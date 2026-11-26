using Microsoft.Extensions.Caching.Memory;

namespace SistemaAlmacen.Api.Services;

// Cache en memoria para catalogos de lectura frecuente
// (familias, estaciones, proyectos) y evitar consultas repetidas.
public sealed class CatalogCache
{
    private readonly IMemoryCache _cache;

    public CatalogCache(IMemoryCache cache)
    {
        _cache = cache;
    }

    // Obtiene un valor del cache o lo calcula y lo guarda.
    public Task<T> ObtenerOAgregarAsync<T>(
        string clave,
        Func<Task<T>> factory,
        TimeSpan? expiracion = null)
    {
        if (_cache.TryGetValue(clave, out T? valor) && valor is not null)
        {
            return Task.FromResult(valor);
        }

        var opciones = new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = expiracion ?? TimeSpan.FromMinutes(10)
        };

        return _cache.GetOrCreateAsync(clave, entry =>
        {
            entry.SetOptions(opciones);
            return factory();
        })!;
    }

    // Invalida un catalogo del cache.
    public void Invalidar(string clave) => _cache.Remove(clave);
}