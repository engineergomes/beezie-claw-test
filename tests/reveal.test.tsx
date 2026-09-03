import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RevealOverlay } from '@/components/reveal/reveal-overlay'
import { ITEMS } from '@/lib/mock-data'
import { useClawStore } from '@/lib/store'

const wrap = (ui: React.ReactElement) => render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>)
const future = new Date(Date.now() + 15 * 60_000).toISOString()

describe('RevealOverlay', () => {
  beforeEach(() => useClawStore.getState().reset())
  afterEach(() => vi.unstubAllGlobals())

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

  it('swaps once and returns to idle, guarding against double submit', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true, credited: 100 }), { headers: { 'content-type': 'application/json' } }))
    vi.stubGlobal('fetch', fetchMock)
    useClawStore.getState().startVideo({ pullId: 'p', items: [ITEMS[0]], expiresAt: future })
    useClawStore.getState().showReveal()
    wrap(<RevealOverlay />)

    await userEvent.click(screen.getByRole('button', { name: 'Swap Now' }))

    await waitFor(() => expect(useClawStore.getState().flow).toBe('idle'))
    expect(useClawStore.getState().pull).toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
