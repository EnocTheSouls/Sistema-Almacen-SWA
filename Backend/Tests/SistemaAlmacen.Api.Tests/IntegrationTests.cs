using System.Net;
using Microsoft.AspNetCore.Mvc.Testing;

namespace SistemaAlmacen.Api.Tests;

// Pruebas de integracion contra una BD MySQL real (desechable).
// Requieren la variable de entorno ConnectionStrings__AlmacenDB apuntando a la BD de prueba
// (por ejemplo almacen_db_v5_test). No se incluyen credenciales en el codigo.
public class IntegrationTests
{
    private static WebApplicationFactory<Program> CreateFactory() =>
        new WebApplicationFactory<Program>();

    [Fact]
    public async Task Health_devuelve_200()
    {
        using var factory = CreateFactory();
        using var client = factory.CreateClient();

        var resp = await client.GetAsync("/health");

        Assert.Equal(HttpStatusCode.OK, resp.StatusCode);
    }

    [Fact]
    public async Task Solicitudes_sin_token_devuelve_401()
    {
        using var factory = CreateFactory();
        using var client = factory.CreateClient();

        var resp = await client.GetAsync("/api/solicitudes");

        Assert.Equal(HttpStatusCode.Unauthorized, resp.StatusCode);
    }

    [Fact]
    public async Task Login_con_credenciales_invalidas_devuelve_401()
    {
        using var factory = CreateFactory();
        using var client = factory.CreateClient();

        var content = new StringContent(
            "{\"NombreUsuario\":\"no-existe\",\"Password\":\"incorrecto\"}",
            System.Text.Encoding.UTF8,
            "application/json");

        var resp = await client.PostAsync("/api/auth/login", content);

        Assert.Equal(HttpStatusCode.Unauthorized, resp.StatusCode);
    }
}