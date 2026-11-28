using System.Collections.Concurrent;

namespace SistemaAlmacen.Api.Services;

// Revocacion de tokens en memoria (por jti).
// Limitacion: no sobrevive reinicios ni se comparte entre instancias.
public static class TokenRevocationStore
{
    private static readonly ConcurrentDictionary<string, DateTime> _revocados = new();

    public static void Revocar(string jti, DateTime expiraEn)
    {
        if (string.IsNullOrWhiteSpace(jti))
        {
            return;
        }

        _revocados[jti] = expiraEn;
    }

    public static bool EstaRevocado(string jti)
    {
        if (string.IsNullOrWhiteSpace(jti))
        {
            return false;
        }

        return _revocados.TryGetValue(jti, out var expira)
            && expira > DateTime.UtcNow;
    }

    public static void LimpiarExpirados()
    {
        foreach (var par in _revocados)
        {
            if (par.Value <= DateTime.UtcNow)
            {
                _revocados.TryRemove(par.Key, out _);
            }
        }
    }
}