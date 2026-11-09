public sealed class CambioDisenoInventario
{
    public int IdMaterial { get; set; }

    public string NumeroParte { get; set; } = "";

    public string TipoCambio { get; set; } = "";

    public decimal InventarioPics { get; set; }

    public decimal InventarioLinea { get; set; }

    public decimal TotalInventario =>
        InventarioPics + InventarioLinea;
}


