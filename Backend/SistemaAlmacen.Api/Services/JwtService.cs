using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using SistemaAlmacen.Api.Dtos;

namespace SistemaAlmacen.Api.Services;

// Genera los tokens JWT para los usuarios autenticados.
public sealed class JwtService
{
    private readonly JwtSettings _settings;

    public JwtService(IOptions<JwtSettings> options)
    {
        _settings = options.Value;
    }

    // Genera un token con los datos y el rol del usuario.
    public (string Token, DateTime ExpiraEn) GenerarToken(
        UsuarioLoginDto usuario)
    {
        // Define la información incluida dentro del token.
        var claims = new List<Claim>
        {
            new(
                JwtRegisteredClaimNames.Sub,
                usuario.IdUsuario.ToString()
            ),
            new(
                JwtRegisteredClaimNames.UniqueName,
                usuario.NombreUsuario
            ),
            new(
                ClaimTypes.NameIdentifier,
                usuario.IdUsuario.ToString()
            ),
            new(
                ClaimTypes.Name,
                usuario.Nombre
            ),
            new(
                ClaimTypes.Role,
                usuario.NombreRol
            ),
            new(
                "idRol",
                usuario.IdRol.ToString()
            ),

            new(
                JwtRegisteredClaimNames.Jti,
                Guid.NewGuid().ToString()
            )
        };

        // Convierte la clave secreta para firmar el token.
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_settings.Key)
        );

        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256
        );
        // Normaliza el rol para asignar la duración del JWT.
        var rolNormalizado =
            usuario.NombreRol
                ?.Trim()
                .ToUpperInvariant() ?? "";

        var duracionToken =
            rolNormalizado switch
            {
                // Administrador: 1 hora.
                "ADMINISTRADOR" =>
                    TimeSpan.FromHours(9),

                // Roles operativos: 12 horas.
                "SUPERVISOR" =>
                    TimeSpan.FromHours(9),

                "MATERIALISTA" =>
                    TimeSpan.FromHours(9),

                "PRODUCCION" =>
                    TimeSpan.FromHours(9),

                "SURTIDOR" =>
                    TimeSpan.FromHours(9),

                // Consulta y cualquier rol no contemplado: 4 horas.
                "CONSULTA" =>
                    TimeSpan.FromHours(4),

                _ =>
                    TimeSpan.FromMinutes(
                        _settings.DuracionMinutos
                    )
            };

        var fechaExpiracion =
            DateTime.UtcNow.Add(
                duracionToken
            );



        // Construye el token con su emisor y duración.
        var token = new JwtSecurityToken(
            issuer: _settings.Issuer,
            audience: _settings.Audience,
            claims: claims,
            expires: fechaExpiracion,
            signingCredentials: credentials
        );

        var tokenGenerado = new JwtSecurityTokenHandler().WriteToken(token);

        // Devuelve el token y su fecha de vencimiento.
        return (tokenGenerado, fechaExpiracion);
    }
}