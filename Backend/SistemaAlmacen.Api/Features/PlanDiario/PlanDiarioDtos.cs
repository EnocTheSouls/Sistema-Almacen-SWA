namespace SistemaAlmacen.Api.Features.PlanDiario;

public sealed class EscaneoPlanDiarioDto
{
    public long IdBomDetalle { get; set; }

    public string SerialKit { get; set; } =
        string.Empty;

    public string Proyecto { get; set; } =
        string.Empty;

    public string Familia { get; set; } =
        string.Empty;

    public DateTime FechaSurtido { get; set; }

    public int IdUsuario { get; set; }
}
public sealed class ResultadoEscaneoDto
{
    public bool Exitoso { get; set; }

    public string Mensaje { get; set; } =
        string.Empty;

    public long? IdMaterialKit { get; set; }

    public long? IdRequerimiento { get; set; }

    public int? IdMaterial { get; set; }

    public string? NumeroParte { get; set; }

    public string? SerialKit { get; set; }

    public string? NumeroRequisicion { get; set; }

    public DateTime? FechaOrden { get; set; }

    public decimal? CantidadDisponible { get; set; }

    public decimal? CantidadConsumida { get; set; }

    public decimal? CantidadRestanteKit { get; set; }

    public decimal? PlanDiario { get; set; }

    public decimal? Consumido { get; set; }

    public decimal? Pendiente { get; set; }

    public decimal? EnLinea { get; set; }

    public decimal? CantidadReportada
    {
        get;
        set;
    }
}

public sealed class MaterialPlanDiarioDto
{
    public long IdBomDetalle { get; set; }

    public int IdArnes { get; set; }

    public string NumeroArnes { get; set; } =
        string.Empty;

    public string NivelDiseno { get; set; } =
        string.Empty;

    public int IdMaterial { get; set; }

    public string NumeroParte { get; set; } =
        string.Empty;

    public string Descripcion { get; set; } =
        string.Empty;

    public decimal PlanDiario { get; set; }

    public decimal Consumido { get; set; }

    public decimal Pendiente { get; set; }

    public decimal EnLinea
    {
        get;
        set;
    }

    public bool SinKitPics { get; set; }
}


public sealed class RegistrarIncidenciaPlanDiarioDto
{
    public long IdBomDetalle
    {
        get;
        set;
    }

    public string Proyecto
    {
        get;
        set;
    } = string.Empty;

    public string Familia
    {
        get;
        set;
    } = string.Empty;

    public DateTime FechaSurtido
    {
        get;
        set;
    }

    public int IdUsuario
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

public sealed class DisponibilidadPicsDto
{
    public bool Disponible
    {
        get;
        set;
    }

    public int CantidadKits
    {
        get;
        set;
    }

    public decimal CantidadDisponible
    {
        get;
        set;
    }
    public string Estado
    { 
        get;
        set;
    } ="AGOTADO";

    public string Mensaje
    {
        get;
        set;
    } = string.Empty;

}


public sealed class FechaDisponiblePlanDiarioDto
{
    public DateTime Fecha
    {
        get;
        set;
    }

    public int MaterialesProgramados
    {
        get;
        set;
    }

    public int MaterialesDisponibles
    {
        get;
        set;
    }

    public int MaterialesSinPics
    {
        get;
        set;
    }

    public string Estado
    {
        get;
        set;
    } = string.Empty;
}

public sealed class RegistrarSerialAlternativoDto
{
    public long IdBomDetalle
    {
        get;
        set;
    }

    public string Proyecto
    {
        get;
        set;
    } = string.Empty;

    public string Familia
    {
        get;
        set;
    } = string.Empty;

    public DateTime FechaSurtido
    {
        get;
        set;
    }

    public string SerialReferencia
    {
        get;
        set;
    } = string.Empty;

    public int IdUsuario
    {
        get;
        set;
    }

    public string? Observaciones
    {
        get;
        set;
    }
    public decimal Cantidad
    {
        get;
        set;
    }
}
