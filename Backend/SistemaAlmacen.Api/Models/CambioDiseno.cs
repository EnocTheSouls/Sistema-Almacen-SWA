namespace SistemaAlmacen.Api.Models;

public sealed class CambioDiseno
{
    public long IdCambio { get; set; }

    public int IdFamilia { get; set; }

    public string NumeroArnesAnterior
    {
        get;
        set;
    } = string.Empty;

    public string NumeroArnesNuevo
    {
        get;
        set;
    } = string.Empty;

    public string NivelDisenoAnterior
    {
        get;
        set;
    } = string.Empty;

    public string NivelDisenoNuevo
    {
        get;
        set;
    } = string.Empty;

    public int IdBomAnterior
    {
        get;
        set;
    }

    public int IdBomNuevo
    {
        get;
        set;
    }

    public DateTime FechaDetectada
    {
        get;
        set;
    }

    public DateTime? FechaEfectiva
    {
        get;
        set;
    }

    public string Estado
    {
        get;
        set;
    } = string.Empty;

    public int? AutorizadoPor
    {
        get;
        set;
    }

    public DateTime? FechaAutorizacion
    {
        get;
        set;
    }

    public string? Observaciones
    {
        get;
        set;
    }
}