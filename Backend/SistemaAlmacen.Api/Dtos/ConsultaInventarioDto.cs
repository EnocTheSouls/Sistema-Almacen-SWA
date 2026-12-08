namespace SistemaAlmacen.Api.Dtos;

// Solicitud de consulta de inventario en lenguaje natural.
public sealed class ConsultaInventarioDto
{
    public string Pregunta { get; set; } = string.Empty;
}

// Respuesta de la consulta de inventario.
public sealed class ConsultaInventarioResultadoDto
{
    public string Pregunta { get; set; } = string.Empty;
    public string SqlGenerado { get; set; } = string.Empty;
    public List<Dictionary<string, object?>> Filas { get; set; } = new();
    public string RespuestaNatural { get; set; } = string.Empty;
    public int TotalFilas { get; set; } 
}
