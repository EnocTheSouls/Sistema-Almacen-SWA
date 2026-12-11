using Serilog;
using Serilog.Context;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using MySqlConnector;
using SistemaAlmacen.Api.Data;
using SistemaAlmacen.Api.Endpoints;
using SistemaAlmacen.Api.Models;
using SistemaAlmacen.Api.Services;
using SistemaAlmacen.Api.Hubs;
using SistemaAlmacen.Api.Features.PlanDiario;
using Prometheus;
using HealthChecks.MySql;
using Azure.Identity;
using Azure.Extensions.AspNetCore.Configuration.Secrets;



var builder = WebApplication.CreateBuilder(args);

// Azure Key Vault configuration (solo en producción/staging)
var keyVaultUri = builder.Configuration["KeyVault:Uri"];
if (!builder.Environment.IsDevelopment() && !string.IsNullOrEmpty(keyVaultUri))
{
    var credential = new DefaultAzureCredential();
    builder.Configuration.AddAzureKeyVault(
        new Uri(keyVaultUri),
        credential
    );
}

// Configura el logging estructurado con Serilog (consola + enrich).
builder.Host.UseSerilog((context, services, configuration) =>
    configuration
        .ReadFrom.Configuration(context.Configuration)
        .ReadFrom.Services(services)
        .Enrich.FromLogContext()
        .WriteTo.Console());

// Configura la documentación OpenAPI.
builder.Services.AddOpenApi();

// Registra la conexión y los repositorios.
builder.Services.AddSingleton<MySqlConnectionFactory>();
builder.Services.AddScoped<RolRepository>();
builder.Services.AddScoped<UsuarioRepository>();
builder.Services.AddScoped<ProyectoRepository>();
builder.Services.AddScoped<FamiliaRepository>();
builder.Services.AddScoped<ArnesRepository>();
builder.Services.AddScoped<ZonaRepository>();
builder.Services.AddScoped<RackRepository>();
builder.Services.AddScoped<UbicacionRepository>();
builder.Services.AddScoped<MaterialRepository>();
builder.Services.AddScoped<MaterialEstacionRepository>();
builder.Services.AddScoped<InventarioRepository>();
builder.Services.AddScoped<EstacionRepository>();
builder.Services.AddScoped<SolicitudRepository>();
builder.Services.AddScoped<MovimientoInventarioRepository>();
builder.Services.AddScoped<ImportacionBomRepository>();
builder.Services.AddScoped<ImportacionFiveMfRepository>();
builder.Services.AddScoped<BomRepository>();
builder.Services.AddScoped<CambioDisenoRepository>();
builder.Services.AddScoped<CambioDisenoService>();
builder.Services.AddScoped<BomImportService>();
builder.Services.AddScoped<PlanDiarioRepository>();
builder.Services.AddScoped<PlanDiarioPosposicionRepository>();
builder.Services.AddScoped<FiveMfImportService>();
builder.Services.AddScoped<BomListExportService>();
builder.Services.AddScoped<IpsExportService>();
builder.Services.AddScoped<MaterialBarcodeExportService>();
builder.Services.AddScoped<AlertaCambioDisenoRepository>();
builder.Services.AddScoped<EstacionImportService>();
builder.Services.AddScoped<MaterialStationImportService>();
builder.Services.AddScoped<MrpRepository>();
builder.Services.AddScoped<MaterialKitRepository>();
builder.Services.AddScoped<MaterialKitImportService>();
builder.Services.AddScoped<PasswordHasher<Usuario>>();
builder.Services.AddScoped<PasswordService>();
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("Jwt"));
builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<BitacoraRepository>();

// Purga periodica de tokens revocados (evita crecimiento en memoria).
builder.Services.AddHostedService<
    SistemaAlmacen.Api.Services.TokenRevocationCleanupService>();

// Cache en memoria para catalogos (Paso 9: rendimiento).
builder.Services.AddMemoryCache();
builder.Services.AddScoped<CatalogCache>();

// Prometheus metrics
builder.Services.AddHttpClient();
builder.Services.AddSingleton(sp => new MetricServer(port: 9090));

// Health checks para monitoreo (orquestadores, uptime, alertas).
builder.Services.AddHealthChecks()
    .AddMySql(
        builder.Configuration.GetConnectionString("DefaultConnection") ??
        Environment.GetEnvironmentVariable("DB_CONNECTION_STRING") ??
        "Server=localhost;Port=3306;Database=almacen_db;User ID=almacen_app;Password=apppass;",
        name: "mysql",
        tags: new[] { "db", "sql", "ready" })
    .AddCheck(
        "api",
        () => Microsoft.Extensions.Diagnostics.HealthChecks.HealthCheckResult.Healthy("API OK"));

builder.Services.AddControllers();
builder.Services.AddProblemDetails();

// Versionado de API: por defecto v1 (no rompe rutas actuales).
builder.Services.AddApiVersioning(opciones =>
{
    opciones.AssumeDefaultVersionWhenUnspecified = true;
    opciones.DefaultApiVersion = new Microsoft.AspNetCore.Mvc.ApiVersion(1, 0);
    opciones.ReportApiVersions = true;
});

builder.Services.AddSignalR();
builder.Services.AddAuthorization(opciones =>
{
    // Politica: solo administradores.
    // Politica: administradores y supervisores (mismos permisos).
    opciones.AddPolicy(
        "Admin",
        policy => policy.RequireRole(
            "ADMINISTRADOR",
            "ADMIN",
            "SUPERVISOR"));

    // Politica: roles operativos (surtido, produccion, materiales, supervisor).
    opciones.AddPolicy(
        "Operativo",
        policy => policy.RequireRole(
            "ADMINISTRADOR",
            "SUPERVISOR",
            "MATERIALISTA",
            "PRODUCCION",
            "SURTIDOR"));

    // Politica: cualquier rol autenticado (incluye CONSULTA).
    opciones.AddPolicy(
        "Lectura",
        policy => policy.RequireAuthenticatedUser());
});

// Limita el tamano maximo de las solicitudes (500 MB para importaciones grandes one-shot).
builder.WebHost.ConfigureKestrel(
    opciones =>
    {
        opciones.Limits.MaxRequestBodySize = 500 * 1024 * 1024;
        opciones.Limits.KeepAliveTimeout = TimeSpan.FromHours(2);
        opciones.Limits.RequestHeadersTimeout = TimeSpan.FromMinutes(5);
        opciones.Limits.MinRequestBodyDataRate = null;
    }
);

builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 500L * 1024L * 1024L;
    options.ValueLengthLimit = int.MaxValue;
    options.MultipartHeadersLengthLimit = int.MaxValue;
});

// Limite de intentos de inicio de sesion por IP.
builder.Services.AddRateLimiter(
    opciones =>
    {
        opciones.AddFixedWindowLimiter(
            "login",
            config =>
            {
                config.PermitLimit = 5;
                config.Window =
                    TimeSpan.FromMinutes(1);
                config.QueueLimit = 0;
                config.AutoReplenishment = true;
            }
        );

        opciones.RejectionStatusCode =
            StatusCodes.Status429TooManyRequests;
    }
);
builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "FrontendRed",
        policy =>
        {
            if (builder.Environment.IsDevelopment())
            {
                policy
                    .SetIsOriginAllowed(origin =>
                    {
                        if (
                            !Uri.TryCreate(
                                origin,
                                UriKind.Absolute,
                                out var uri
                            )
                        )
                        {
                            return false;
                        }

                        var hostPermitido =
                            uri.IsLoopback ||
                            uri.Host.StartsWith(
                                "172.30.83.",
                                StringComparison.Ordinal
                            );

                        var puertoPermitido =
                            uri.Port == 5173 ||
                            uri.Port == 5174;

                        return
                            uri.Scheme == Uri.UriSchemeHttp &&
                            hostPermitido &&
                            puertoPermitido;
                    })
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .AllowCredentials();
            }
            else
            {
                var origenes =
                    builder.Configuration
                        .GetSection("Cors:Origins")
                        .Get<string[]>()
                    ?? new[]
                    {
                        "https://swa.empresa.com"
                    };

                policy
                    .WithOrigins(
                        origenes
                    )
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .AllowCredentials();
            }
        }
    );
});



var jwtKey = builder.Configuration["Jwt:Key"]
    ?? throw new InvalidOperationException(
        "No se encontró la clave JWT."
    );

// Obtiene el emisor autorizado.
var jwtIssuer = builder.Configuration["Jwt:Issuer"]
    ?? throw new InvalidOperationException(
        "No se encontró el emisor JWT."
    );

// Obtiene la audiencia autorizada.
var jwtAudience = builder.Configuration["Jwt:Audience"]
    ?? throw new InvalidOperationException(
        "No se encontró la audiencia JWT."
    );

// Configura la validación de los tokens recibidos.
builder.Services
    .AddAuthentication(
        JwtBearerDefaults.AuthenticationScheme
    )
    .AddJwtBearer(options =>
    {
        
        options.TokenValidationParameters =
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,

                ValidIssuer = jwtIssuer,
                ValidAudience = jwtAudience,

                IssuerSigningKey =
                    new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(jwtKey)
                    ),

                // Rechaza el token inmediatamente al vencer.
                ClockSkew = TimeSpan.Zero
            };
        options.Events =
new JwtBearerEvents
{
    OnMessageReceived =
        context =>
        {
            var accessToken =
                context.Request.Query[
                    "access_token"
                ];

            var path =
                context.HttpContext
                    .Request
                    .Path;

            if (
                !string.IsNullOrWhiteSpace(
                    accessToken
                ) &&
                path.StartsWithSegments(
                    "/hubs/notificaciones"
                )
            )
            {
                context.Token =
                    accessToken;
            }

            return Task.CompletedTask;
        },

        OnTokenValidated =
            context =>
            {
                var jti = context.Principal?.FindFirstValue(
                    System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Jti);

                if (!string.IsNullOrEmpty(jti)
                    && TokenRevocationStore.EstaRevocado(jti))
                {
                    context.Fail("Token revocado.");
                }

                return Task.CompletedTask;
            }
};
    });

var app = builder.Build();

// Registra un ID de correlacion por request y lo propaga al log.
app.Use(async (context, next) =>
{
    var correlationId =
        context.Request.Headers["X-Correlation-Id"].FirstOrDefault()
        ?? Guid.NewGuid().ToString("N");

    context.Response.Headers["X-Correlation-Id"] = correlationId;

    using (LogContext.PushProperty("CorrelationId", correlationId))
    {
        await next();
    }
});

// Log de cada request (metodo, ruta, codigo y latencia).
app.UseSerilogRequestLogging();

// Prometheus metrics (protegido: expone rutas, latencias y volumen de operacion).
app.UseHttpMetrics();
app.MapMetrics("/metrics").RequireAuthorization("Admin");

// Cabeceras de seguridad (no afectan el entorno de desarrollo).
app.Use(async (context, next) =>
{
    var cabeceras = context.Response.Headers;

    cabeceras["X-Content-Type-Options"] = "nosniff";
    cabeceras["X-Frame-Options"] = "DENY";
    cabeceras["Referrer-Policy"] = "no-referrer";
    cabeceras["Permissions-Policy"] =
        "geolocation=(), camera=(), microphone=()";

    if (!app.Environment.IsDevelopment())
    {
        cabeceras["Strict-Transport-Security"] =
            "max-age=31536000; includeSubDomains";

        cabeceras["Content-Security-Policy"] =
            "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'self'";
    }

    await next();
});

// En produccion, cualquier excepcion no controlada
// devuelve un mensaje generico sin exponer detalles
// internos (SQL, rutas, etc.). El detalle se registra
// en la consola del servidor.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler(
        errorApp =>
        {
            errorApp.Run(
                async context =>
                {
                    context.Response.StatusCode =
                        StatusCodes
                            .Status500InternalServerError;

                    context.Response.ContentType =
                        "application/json";

                    await context.Response
                        .WriteAsJsonAsync(
                            new
                            {
                                title =
                                    "Ocurrio un error interno.",

                                statusCode =
                                    StatusCodes
                                        .Status500InternalServerError
                            }
                        );
                }
            );
        }
    );
}

// Permite que React y SignalR
// se conecten con la API.
app.UseCors(
    "FrontendRed"
);

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/openapi/v1.json", "SWA API v1");
        c.RoutePrefix = "swagger";
        c.DocumentTitle = "SWA API Documentation";
        c.DefaultModelsExpandDepth(-1);
        c.DisplayRequestDuration();
        c.EnableDeepLinking();
        c.EnableFilter();
        c.ShowExtensions();
    });
}


// Redirige las solicitudes HTTP hacia HTTPS
// solo en produccion (evita romper el entorno de desarrollo).
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

// Activa la validacion de identidad y permisos.
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

// Verifica que la API esté funcionando.
app.MapGet("/", () => Results.Ok(new
{
    aplicacion = "Sistema de Gestión de Almacén",
    estado = "API funcionando"
}));

// Version de la API (observabilidad).
app.MapGet(
    "/version",
    () => Results.Ok(
        new
        {
            version = "1.7.0"
        }
    )
);

// Verifica temporalmente la conexión con MySQL (solo en desarrollo).
if (app.Environment.IsDevelopment())
app.MapGet(
    "/api/database/test",
    async (MySqlConnectionFactory connectionFactory) =>
    {
        try
        {
            await using var connection =
                connectionFactory.CreateConnection();

            await connection.OpenAsync();

            await using var command =
                connection.CreateCommand();

            command.CommandText = """
                SELECT
                    DATABASE() AS base_datos,
                    CURRENT_USER() AS usuario_actual,
                    VERSION() AS version_mysql;
                """;

            await using var reader =
                await command.ExecuteReaderAsync();

            if (!await reader.ReadAsync())
            {
                return Results.Problem(
                    title: "Consulta sin resultados",
                    detail:
                        "MySQL no devolvió información de la conexión.",
                    statusCode:
                        StatusCodes.Status500InternalServerError
                );
            }

            return Results.Ok(new
            {
                estado = "Conexión exitosa",
                baseDatos = reader.GetString("base_datos"),
                usuarioActual =
                    reader.GetString("usuario_actual"),
                versionMySql =
                    reader.GetString("version_mysql")
            });
        }
        catch (MySqlException)
        {
            return Results.Problem(
                title: "Error de conexión con MySQL",
                detail:
                    "No fue posible conectar con la base de datos.",
                statusCode:
                    StatusCodes.Status500InternalServerError
            );
        }
    }
).RequireAuthorization("Admin");

// Devuelve información del usuario autenticado.
app.MapGet(
    "/api/auth/me",
    (HttpContext context) =>
    {
        var usuario = context.User.Identity?.Name;

        var claims = context.User.Claims
            .Select(claim => new
            {
                tipo = claim.Type,
                valor = claim.Value
            })
            .ToList();

        return Results.Ok(new
        {
            autenticado =
                context.User.Identity?.IsAuthenticated ?? false,
            usuario,
            claims
        });
    }
).RequireAuthorization();

app.MapGet(
    "/api/importaciones-5mf/{idImportacion:long}/errores",
    async (
        long idImportacion,
        ImportacionFiveMfRepository repository
    ) =>
    {
    var errores =
        await repository.ObtenerErroresAsync(
            idImportacion
        );

    return Results.Ok(errores);
}).RequireAuthorization();

app.MapGet(
"/api/bitacora",
async (
    BitacoraRepository repository
) =>
{
    return Results.Ok(
        await repository.ObtenerAsync()
    );
}).RequireAuthorization();

/* app.MapGet(
"/api/bitacora/5mf",
async (
    BitacoraRepository repository
) =>
{
    return Results.Ok(
        await repository
            .ObtenerPorAccionAsync(
                "IMPORTACION_5MF"
            )
    );
});

app.MapGet(
"/api/bitacora/5mf/errores",
async (
    BitacoraRepository repository
) =>
{
    return Results.Ok(
        await repository
            .ObtenerPorAccionAsync(
                "ERROR_5MF"
            )
    );
}); */



// Registra LISA DE las rutas de la aplicación.
app.MapRolEndpoints();
app.MapUsuarioEndpoints();
app.MapAuthEndpoints();
app.MapProyectoEndpoints();
app.MapFamiliaEndpoints();
app.MapArnesEndpoints();
app.MapZonaEndpoints();
app.MapRackEndpoints();
app.MapUbicacionEndpoints();
app.MapMaterialEndpoints();
app.MapInventarioEndpoints();
app.MapEstacionEndpoints();
app.MapSolicitudEndpoints();
app.MapMovimientoInventarioEndpoints();
app.MapBomImportEndpoints();
app.MapFiveMfImportEndpoints();
app.MapBomListEndpoints();
app.MapIpsExportEndpoints();
app.MapMaterialBarcodeExportEndpoints();
app.MapGroup("/api").MapAlertaCambioDisenoEndpoints();
app.MapControllers();
app.MapMaterialStationImportEndpoints();
app.MapMrpEndpoints();
app.MapMaterialKitEndpoints();
app.MapSurtidoMrpEndpoints();
app.MapPlanDiarioEndpoints();
app.MapPlanDiarioPosposicionEndpoints();

// Health checks
app.MapHealthChecks("/health");
app.MapHealthChecks("/health/ready", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready")
});
app.MapHealthChecks("/health/live", new Microsoft.AspNetCore.Diagnostics.HealthChecks.HealthCheckOptions
{
    Predicate = _ => false
});

app.MapHub<NotificacionHub>("/hubs/notificaciones");
app.Run();

// Permite usar WebApplicationFactory<Program> en las pruebas de integracion.
public partial class Program { }
