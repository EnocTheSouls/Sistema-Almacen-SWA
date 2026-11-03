namespace SistemaAlmacen.Api.Models;

public sealed class CambioDisenoMaterial
{
    public long IdCambioMaterial
    {
        get;
        set;
    }

    public long IdCambio
    {
        get;
        set;
    }

    public int IdMaterial
    {
        get;
        set;
    }

    public string TipoCambio
    {
        get;
        set;
    } = string.Empty;

    public decimal? CantidadAnterior
    {
        get;
        set;
    }

    public decimal? CantidadNueva
    {
        get;
        set;
    }
}