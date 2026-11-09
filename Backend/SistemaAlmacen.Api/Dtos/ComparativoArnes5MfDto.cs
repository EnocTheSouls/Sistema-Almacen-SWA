using System.Security.Claims;
using SistemaAlmacen.Api.Data;
using SistemaAlmacen.Api.Models;
using SistemaAlmacen.Api.Services;

public sealed class ComparativoArnes5MfDto
{
    public string TipoCambio { get; set; } = "";

    public string Proyecto { get; set; } = "";

    public string Familia { get; set; } = "";

    public int Semana { get; set; }

    public string NumeroParteAnterior { get; set; } = "";

    public string DisenoAnterior { get; set; } = "";

    public string NumeroParteNuevo { get; set; } = "";

    public string DisenoNuevo { get; set; } = "";

    public DateTime FechaInicio { get; set; }

    public int DiasRestantes { get; set; }
}