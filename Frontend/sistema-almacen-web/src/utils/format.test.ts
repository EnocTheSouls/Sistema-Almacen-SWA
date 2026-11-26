import { describe, expect, it } from 'vitest'
import { formatearCantidad } from './format'

describe('formatearCantidad', () => {
  it('agrega separador de miles y dos decimales', () => {
    expect(formatearCantidad(1234.5)).toBe('1,234.50')
  })

  it('mantiene dos decimales en cero', () => {
    expect(formatearCantidad(0)).toBe('0.00')
  })
})