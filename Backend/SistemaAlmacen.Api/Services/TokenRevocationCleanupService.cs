using SistemaAlmacen.Api.Services;

namespace SistemaAlmacen.Api.Services;

// Servicio en segundo plano que purga tokens revocados ya expirados.
// Evita el crecimiento indefinido del almacen en memoria.
public sealed class TokenRevocationCleanupService : BackgroundService
{
    private static readonly TimeSpan Intervalo =
        TimeSpan.FromMinutes(5);

    private readonly ILogger<TokenRevocationCleanupService> _logger;

    public TokenRevocationCleanupService(
        ILogger<TokenRevocationCleanupService> logger)
    {
        _logger = logger;
    }

    protected override async Task ExecuteAsync(
        CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                TokenRevocationStore.LimpiarExpirados();
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "No se pudo limpiar el almacen de tokens revocados.");
            }

            await Task.Delay(
                Intervalo,
                stoppingToken);
        }
    }
}