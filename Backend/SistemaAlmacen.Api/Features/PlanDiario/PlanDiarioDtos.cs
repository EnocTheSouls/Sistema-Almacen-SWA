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
}

public sealed class ResultadoEscaneoDto
{
    public bool Exitoso { get; set; }

    public string Mensaje { get; set; } =
        string.Empty;

    public long? IdMaterialKit { get; set; }

    public int? IdMaterial { get; set; }

    public string? NumeroParte { get; set; }

    public string? SerialKit { get; set; }

    public decimal? CantidadDisponible { get; set; }

    public decimal? CantidadConsumida { get; set; }

    public decimal? PlanDiario { get; set; }

    public decimal? Consumido { get; set; }

    public decimal? Pendiente { get; set; }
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
}