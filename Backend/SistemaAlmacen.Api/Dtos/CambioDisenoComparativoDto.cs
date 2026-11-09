namespace SistemaAlmacen.Api.Models;

public sealed class CambioDisenoComparativoDto
{
    public long IdCambio { get; set; }

    public string ArnesAnterior { get; set; } = "";

    public string ArnesNuevo { get; set; } = "";

    public string DisenoAnterior { get; set; } = "";

    public string DisenoNuevo { get; set; } = "";

    public int SetsAnterior { get; set; }

    public int SetsNuevo { get; set; }

    public int DiferenciaSets =>
        SetsNuevo - SetsAnterior;

    public int MaterialesAgregados { get; set; }

    public int MaterialesEliminados { get; set; }

    public int MaterialesModificados { get; set; }
}