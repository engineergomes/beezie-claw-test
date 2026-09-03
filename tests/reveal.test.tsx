import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { RevealOverlay } from '@/components/reveal/reveal-overlay'
import { ITEMS } from '@/lib/mock-data'
import { useClawStore } from '@/lib/store'

const wrap = (ui: React.ReactElement) => render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>)
const future = new Date(Date.now() + 15 * 60_000).toISOString()

describe('RevealOverlay', () => {
  beforeEach(() => useClawStore.getState().reset())

  it('renders nothing when idle', () => {
    wrap(<RevealOverlay />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('renders single layout for one item', () => {
    useClawStore.getState().startVideo({ pullId: 'p', items: [ITEMS[0]], expiresAt: future })
    useClawStore.getState().showReveal()
    wrap(<RevealOverlay />)
    expect(screen.getByRole('button', { name: 'Swap Now' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Keep Item' })).toBeInTheDocument()
    expect(screen.getByText('Swap Value')).toBeInTheDocument()
  })

  it('renders multi layout with select all and countdown', () => {
    useClawStore.getState().startVideo({ pullId: 'p', items: ITEMS.slice(0, 3), expiresAt: future })
    useClawStore.getState().showReveal()
    wrap(<RevealOverlay />)
    expect(screen.getByRole('button', { name: 'Select all' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Swap for/ })).toHaveLength(3)
    expect(screen.getByText(/Expires in/)).toBeInTheDocument()
  })
})
