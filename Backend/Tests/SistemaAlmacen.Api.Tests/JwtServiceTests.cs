using System.IdentityModel.Tokens.Jwt;
using Microsoft.Extensions.Options;
using SistemaAlmacen.Api.Dtos;
using SistemaAlmacen.Api.Services;

namespace SistemaAlmacen.Api.Tests;

public sealed class JwtServiceTests
{
    private static JwtService CrearServicio()
    {
        var settings = new JwtSettings
        {
            Key = "clave_de_prueba_super_larga_0123456789",
            Issuer = "swa-test",
            Audience = "swa-test-aud",
            DuracionMinutos = 30
        };

        return new JwtService(Options.Create(settings));
    }

    [Fact]
    public void GenerarToken_IncluyeRolYExpiracionDeAdministrador()
    {
        var servicio = CrearServicio();
        var usuario = new UsuarioLoginDto
        {
            IdUsuario = 7,
            Nombre = "Admin",
            NombreUsuario = "admin",
            IdRol = 1,
            NombreRol = "ADMINISTRADOR"
        };

        var (token, expira) = servicio.GenerarToken(usuario);

        var leido = new JwtSecurityTokenHandler().ReadJwtToken(token);

        Assert.Equal("swa-test", leido.Issuer);
        Assert.Contains(leido.Claims, c => c.Type == System.Security.Claims.ClaimTypes.Role && c.Value == "ADMINISTRADOR");
        var horas = (expira - DateTime.UtcNow).TotalHours;
        Assert.InRange(horas, 8.9, 9.1);
    }

    [Fact]
    public void GenerarToken_RolConsulta_ExpiraEnCuatroHoras()
    {
        var servicio = CrearServicio();
        var usuario = new UsuarioLoginDto
        {
            IdUsuario = 9,
            Nombre = "Consulta",
            NombreUsuario = "consulta",
            IdRol = 2,
            NombreRol = "CONSULTA"
        };

        var (_, expira) = servicio.GenerarToken(usuario);

        var horas = (expira - DateTime.UtcNow).TotalHours;
        Assert.InRange(horas, 3.9, 4.1);
    }
}