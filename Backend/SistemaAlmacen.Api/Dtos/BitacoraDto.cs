namespace SistemaAlmacen.Api.Dtos;

public sealed class BitacoraDto
{
    public long IdLog { get; set; }

    public DateTime FechaHora { get; set; }

    public int IdUsuario { get; set; }

    public string Accion { get; set; } = string.Empty;

    public string? TablaAfectada { get; set; }

    public string? IdRegistro { get; set; }

    public string? Detalle { get; set; }
}