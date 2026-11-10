namespace SistemaAlmacen.Api.Dtos;

public sealed class ConfigurarVisibilidadDto
{
    public string NumeroParte { get; set; } = "";

    public bool Visible { get; set; }
}