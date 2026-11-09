namespace SistemaAlmacen.Api.Models;

public sealed class Comparativo5MfDto
{
    public string NumeroArnes { get; set; } = "";

    public string NivelDiseno { get; set; } = "";

    public decimal SetsAnterior { get; set; }

    public decimal SetsActual { get; set; }

    public decimal DiferenciaSets =>
        SetsActual - SetsAnterior;

    public string Proyecto { get; set; } = "";

    public string Familia { get; set; } = "";

    public int Semana { get; set; }
}