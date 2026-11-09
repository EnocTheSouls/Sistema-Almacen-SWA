namespace SistemaAlmacen.Api.Dtos;

public sealed class Cambio5MfDetalleDto
{
    public string NumeroParte { get; set; } = "";

    public string Descripcion { get; set; } = "";

    public string DisenoAnterior { get; set; } = "";

    public string DisenoNuevo { get; set; } = "";

    public List<MaterialCambioDto>
        MaterialesAgregados
    { get; set; } = [];

    public List<MaterialCambioDto>
        MaterialesObsoletos
    { get; set; } = [];
}

public sealed class MaterialCambioDto
{
    public string NumeroParte { get; set; } = "";

    public string Descripcion { get; set; } = "";
}