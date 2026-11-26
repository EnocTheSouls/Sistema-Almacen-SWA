// Utilidades de formato compartidas por la UI.

// Formatea una cantidad con separador de miles y dos decimales.
export function formatearCantidad(valor: number): string {
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(valor)
}