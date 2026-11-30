namespace SistemaAlmacen.Api.Models;

public sealed class VersionArnesDto
{
    public int IdArnes { get; set; }

    public string NivelDiseno { get; set; }
        = string.Empty;

    public string Estado { get; set; }
        = string.Empty;

    public string NombreFamilia { get; set; }
        = string.Empty;

    public string NombreProyecto { get; set; }
        = string.Empty;

    public bool Vigente { get; set; }

    public bool MostrarMrp { get; set; }

    public bool MostrarPlanDiario { get; set; }
}
