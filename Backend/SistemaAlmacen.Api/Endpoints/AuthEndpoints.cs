using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.AspNetCore.RateLimiting;
using SistemaAlmacen.Api.Data;
using SistemaAlmacen.Api.Dtos;
using SistemaAlmacen.Api.Models;
using SistemaAlmacen.Api.Services;


namespace SistemaAlmacen.Api.Endpoints;

// Define las rutas para autenticar usuarios.
public static class AuthEndpoints
{
    // Hash fijo para igualar el tiempo de respuesta cuando el usuario
    // no existe (mitiga la enumeracion de usuarios por tiempo).
    private static readonly string _hashFijo =
        new Microsoft.AspNetCore.Identity.PasswordHasher<Usuario>()
            .HashPassword(new Usuario(), "hash-fijo-anti-enumeracion");

    // Bloqueo por intentos fallidos (en memoria).
    private static readonly System.Collections.Concurrent.ConcurrentDictionary<
        string, (int Intentos, DateTime BloqueadoHasta)> _intentos = new();

    private const int MaxIntentos = 5;

    // Bloqueo progresivo segun el numero de intentos fallidos.
    private static readonly TimeSpan[] Bloqueos =
    {
        TimeSpan.FromMinutes(5),
        TimeSpan.FromMinutes(15),
        TimeSpan.FromMinutes(30)
    };

    // Devuelve el tiempo de bloqueo que corresponde a los intentos acumulados.
    private static TimeSpan ObtenerBloqueo(int intentos)
    {
        if (intentos < MaxIntentos)
        {
            return TimeSpan.Zero;
        }

        var nivel = (intentos - MaxIntentos) / MaxIntentos;

        return nivel < Bloqueos.Length
            ? Bloqueos[nivel]
            : Bloqueos[^1];
    }

    private static void RegistrarFallido(string clave)
    {
        if (string.IsNullOrWhiteSpace(clave))
        {
            return;
        }

        _intentos.AddOrUpdate(
            clave,
            (1, DateTime.MinValue),
            (k, prev) =>
            {
                // Si el bloqueo anterior ya vencio, se reinicia el conteo.
                var bloqueoVencido =
                    prev.BloqueadoHasta != DateTime.MinValue &&
                    prev.BloqueadoHasta <= DateTime.UtcNow;

                var intentos =
                    bloqueoVencido
                        ? 1
                        : prev.Intentos + 1;

                var bloqueo =
                    intentos >= MaxIntentos
                        ? DateTime.UtcNow.Add(
                            ObtenerBloqueo(intentos))
                        : DateTime.MinValue;

                return (intentos, bloqueo);
            });
    }

    public static void MapAuthEndpoints(
        this WebApplication app)
    {
        // Agrupa las rutas bajo /api/auth.
        var grupo = app.MapGroup("/api/auth")
            .WithTags("Autenticación");

        // Valida las credenciales y genera un token JWT.
        grupo.MapPost("/login", async (
            LoginDto dto,
            UsuarioRepository usuarioRepository,
            PasswordService passwordService,
            JwtService jwtService) =>
        {
            // Valida que las credenciales tengan contenido.
            if (string.IsNullOrWhiteSpace(dto.NombreUsuario) ||
                string.IsNullOrWhiteSpace(dto.Password))
            {
                return Results.BadRequest(new
                {
                    mensaje =
                        "El usuario y la contraseña son obligatorios."
                });
            }

            // Clave normalizada para el bloqueo por intentos.
            var claveBloqueo = dto.NombreUsuario.Trim().ToUpperInvariant();

            // Bloquea temporalmente tras varios intentos fallidos.
            if (_intentos.TryGetValue(claveBloqueo, out var estado)
                && estado.BloqueadoHasta > DateTime.UtcNow)
            {
                var restante =
                    estado.BloqueadoHasta - DateTime.UtcNow;

                var minutos =
                    Math.Max(1, (int)Math.Ceiling(restante.TotalMinutes));

                return Results.Json(
                    new
                    {
                        mensaje =
                            $"Demasiados intentos. Espera {minutos} minuto(s) e intenta de nuevo."
                    },
                    statusCode:
                        StatusCodes.Status429TooManyRequests
                );
            }

            // Busca al usuario y obtiene su hash internamente.
            var usuarioLogin =
                await usuarioRepository.ObtenerParaLoginAsync(
                    dto.NombreUsuario.Trim()
                );
            if (usuarioLogin is null)
            {
                RegistrarFallido(claveBloqueo);

                // Verifica contra un hash fijo para no revelar
                // si el usuario existe mediante el tiempo de respuesta.
                passwordService.VerificarPassword(
                    new Usuario(),
                    _hashFijo,
                    dto.Password);

                return Results.Unauthorized();
            }

            // Impide el acceso a usuarios desactivados.
            if (!usuarioLogin.Activo)
            {
                return Results.Json(
                    new
                    {
                        mensaje =
                            "El usuario se encuentra desactivado."
                    },
                    statusCode:
                        StatusCodes.Status403Forbidden
                );
            }

            // Crea un modelo interno para verificar el hash.
            var usuario = new Usuario
            {
                IdUsuario = usuarioLogin.IdUsuario,
                Nombre = usuarioLogin.Nombre,
                NombreUsuario = usuarioLogin.NombreUsuario,
                PasswordHash = usuarioLogin.PasswordHash,
                IdRol = usuarioLogin.IdRol,
                Activo = usuarioLogin.Activo
            };

            // Compara la contraseña con el hash almacenado.
            var passwordValido =
                passwordService.VerificarPassword(
                    usuario,
                    usuarioLogin.PasswordHash,
                    dto.Password
                );

            if (!passwordValido)
            {
                RegistrarFallido(claveBloqueo);
                return Results.Unauthorized();
            }

            // Login exitoso: limpia los intentos fallidos previos.
            _intentos.TryRemove(claveBloqueo, out _);

            // Genera un token firmado para el usuario.
            var resultadoToken =
                jwtService.GenerarToken(usuarioLogin);

            var respuesta = new LoginRespuestaDto
            {
                Token = resultadoToken.Token,
                ExpiraEn = resultadoToken.ExpiraEn,
                IdUsuario = usuarioLogin.IdUsuario,
                Nombre = usuarioLogin.Nombre,
                NombreUsuario = usuarioLogin.NombreUsuario,
                IdRol = usuarioLogin.IdRol,
                NombreRol = usuarioLogin.NombreRol
            };

            return Results.Ok(respuesta);
        })
        .WithName("IniciarSesion")
        .RequireRateLimiting("login")
        .AllowAnonymous();

        // Cambia la contraseña del usuario autenticado.
        grupo.MapPut("/cambiar-password", async (
            CambiarPasswordDto dto,
            ClaimsPrincipal principal,
            UsuarioRepository usuarioRepository,
            PasswordService passwordService) =>
        {
            // Valida que ambas contraseñas tengan contenido.
            if (string.IsNullOrWhiteSpace(dto.PasswordActual) ||
                string.IsNullOrWhiteSpace(dto.PasswordNueva))
            {
                return Results.BadRequest(new
                {
                    mensaje =
                        "La contraseña actual y la nueva son obligatorias."
                });
            }

            // Valida la longitud mínima de la contraseña nueva.
            if (dto.PasswordNueva.Length < 8)
            {
                return Results.BadRequest(new
                {
                    mensaje =
                        "La contraseña nueva debe contener al menos 8 caracteres."
                });
            }

            // Obtiene el identificador desde el token JWT.
            var idUsuarioTexto =
                principal.FindFirstValue(
                    ClaimTypes.NameIdentifier
                );

            if (!int.TryParse(idUsuarioTexto, out var idUsuario))
            {
                return Results.Unauthorized();
            }

            // Obtiene el usuario y su hash desde MySQL.
            var usuarioLogin =
                await usuarioRepository.ObtenerParaLoginPorIdAsync(
                    idUsuario
                );

            if (usuarioLogin is null || !usuarioLogin.Activo)
            {
                return Results.Unauthorized();
            }

            // Construye el modelo requerido por PasswordService.
            var usuario = new Usuario
            {
                IdUsuario = usuarioLogin.IdUsuario,
                Nombre = usuarioLogin.Nombre,
                NombreUsuario = usuarioLogin.NombreUsuario,
                PasswordHash = usuarioLogin.PasswordHash,
                IdRol = usuarioLogin.IdRol,
                Activo = usuarioLogin.Activo
            };

            // Comprueba que la contraseña actual sea correcta.
            var passwordActualValido =
                passwordService.VerificarPassword(
                    usuario,
                    usuarioLogin.PasswordHash,
                    dto.PasswordActual
                );

            if (!passwordActualValido)
            {
                return Results.BadRequest(new
                {
                    mensaje = "La contraseña actual es incorrecta."
                });
            }

            // Evita reutilizar la misma contraseña.
            if (dto.PasswordActual == dto.PasswordNueva)
            {
                return Results.BadRequest(new
                {
                    mensaje =
                        "La contraseña nueva debe ser diferente de la actual."
                });
            }

            // Genera y guarda el nuevo hash.
            var passwordHashNuevo =
                passwordService.CrearHash(
                    usuario,
                    dto.PasswordNueva
                );

            var actualizado =
                await usuarioRepository.ActualizarPasswordAsync(
                    idUsuario,
                    passwordHashNuevo
                );

            if (!actualizado)
            {
                return Results.Problem(
                    title: "No se actualizó la contraseña",
                    detail:
                        "No fue posible guardar la contraseña nueva.",
                    statusCode:
                        StatusCodes.Status500InternalServerError
                );
            }

            return Results.Ok(new
            {
                mensaje = "La contraseña se actualizó correctamente."
            });
        })
        .WithName("CambiarPassword")
        .RequireAuthorization();

        grupo.MapPost("/reset-password/{id:int}", async (
    int id,
    ClaimsPrincipal principal,
    UsuarioRepository usuarioRepository,
    PasswordService passwordService,
    BitacoraRepository bitacoraRepository) =>
{
    var usuarioLogin =
        await usuarioRepository
            .ObtenerParaLoginPorIdAsync(id);

    if (usuarioLogin is null)
    {
        return Results.NotFound(new
        {
            mensaje = "Usuario no encontrado."
        });
    }

    var usuario = new Usuario
    {
        IdUsuario = usuarioLogin.IdUsuario,
        Nombre = usuarioLogin.Nombre,
        NombreUsuario = usuarioLogin.NombreUsuario,
        PasswordHash = usuarioLogin.PasswordHash,
        IdRol = usuarioLogin.IdRol,
        Activo = usuarioLogin.Activo
    };

    var nuevaPassword =
        GenerarPasswordTemporal();

    var nuevoHash =
        passwordService.CrearHash(
            usuario,
            nuevaPassword
        );

    var actualizado =
        await usuarioRepository
            .ActualizarPasswordAsync(
                usuarioLogin.IdUsuario,
                nuevoHash
            );

    if (!actualizado)
    {
        return Results.Problem(
            "No fue posible restablecer la contraseña."
        );
    }

    // Audita el reseteo sin registrar nunca la contraseña temporal.
    var idAdminTexto =
        principal.FindFirstValue(
            ClaimTypes.NameIdentifier);

    if (!int.TryParse(idAdminTexto, out var idAdminValido))
    {
        idAdminValido = 0;
    }

    await bitacoraRepository.RegistrarAsync(
        idAdminValido,
        "RESET_PASSWORD",
        "usuarios",
        usuarioLogin.IdUsuario.ToString(),
        $"Reseteo de contraseña del usuario {usuarioLogin.NombreUsuario}.");

    return Results.Ok(new
    {
        mensaje = "Contraseña restablecida.",
        passwordTemporal = nuevaPassword
    });
})
.RequireAuthorization(
    policy =>
        policy.RequireRole(
            "Administrador",
            "ADMINISTRADOR",
            "ADMIN",
            "SUPERVISOR"
        )
);

        // Cierra la sesion revocando el token actual (por jti).
        grupo.MapPost("/logout", (ClaimsPrincipal principal) =>
        {
            var jti = principal.FindFirstValue(
                System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Jti);

            var expTexto = principal.FindFirstValue(
                System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Exp);

            var expira = DateTime.UtcNow.AddMinutes(5);
            if (long.TryParse(expTexto, out var expUnix))
            {
                expira =
                    DateTimeOffset.FromUnixTimeSeconds(expUnix).UtcDateTime;
            }

            TokenRevocationStore.Revocar(jti ?? string.Empty, expira);
            return Results.Ok(new { mensaje = "Sesion cerrada." });
        })
        .WithName("CerrarSesion")
        .RequireAuthorization();
    }

    // Genera una contrasena temporal aleatoria y segura
    // para restablecer el acceso de un usuario.
    private static string GenerarPasswordTemporal()
    {
        const string caracteres =
            "ABCDEFGHJKLMNPQRSTUVWXYZ" +
            "abcdefghijkmnopqrstuvwxyz" +
            "23456789";

        const int longitud = 14;

        var resultado =
            new char[longitud];

        for (var i = 0; i < longitud; i++)
        {
            resultado[i] =
                caracteres[
                    RandomNumberGenerator
                        .GetInt32(caracteres.Length)
                ];
        }

        return new string(resultado);
    }
}
