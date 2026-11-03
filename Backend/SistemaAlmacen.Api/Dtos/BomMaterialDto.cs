namespace SistemaAlmacen.Api.Dtos;

public sealed class BomMaterialDto
{
    public int IdMaterial
    {
        get;
        set;
    }

    public decimal CantidadRequerida
    {
        get;
        set;
    }
}