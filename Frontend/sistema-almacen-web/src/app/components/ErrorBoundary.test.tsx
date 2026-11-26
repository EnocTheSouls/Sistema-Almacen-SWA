import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import ErrorBoundary from './ErrorBoundary'

function Rompe(): ReactElement {
  throw new Error('boom')
}

describe('ErrorBoundary', () => {
  it('muestra el respaldo cuando un hijo lanza error', () => {
    render(
      <ErrorBoundary>
        <Rompe />
      </ErrorBoundary>,
    )

    expect(screen.getByText(/ocurrió un error inesperado/i)).toBeInTheDocument()
  })
})