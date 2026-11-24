namespace SistemaAlmacen.Api.Dtos;

// Recibe los datos necesarios para surtir un material solicitado.
public sealed class SurtirSolicitudDetalleDto
{
    // Detalle específico de la solicitud que será surtido.
    public long IdDetalle { get; set; }

    // Ubicación física desde donde se retirará el material.
    public int IdUbicacion { get; set; }

    // Cantidad que el materialista está surtiendo.
    public decimal Cantidad { get; set; }

    // Referencia operativa opcional.
    public string? Referencia { get; set; }

    // Observaciones opcionales del materialista.
    public string? Comentarios { get; set; }

    // Usuario que realiza el surtido (opcional).
    public int IdUsuario { get; set; }
}

// Registro de un surtido de solicitud (material faltante).
public sealed class RegistroSurtidoSolicitudDto
{
    public long IdRegistro { get; set; }

    public long IdSolicitud { get; set; }

    public long IdDetalle { get; set; }

    public int? IdProyecto { get; set; }

    public int? IdFamilia { get; set; }

    public int? IdEstacion { get; set; }

    public int? IdMaterial { get; set; }

    public string? NumeroParteMaterial { get; set; }

    public string? DescripcionMaterial { get; set; }

    public string? NombreProyecto { get; set; }

    public string? NombreFamilia { get; set; }

    public string? NombreEstacion { get; set; }

    public decimal CantidadSolicitada { get; set; }

    public decimal CantidadSurtida { get; set; }

    public int? CantidadBolsas { get; set; }

    public int? IdUsuario { get; set; }

    public DateTime FechaSurtido { get; set; }
}