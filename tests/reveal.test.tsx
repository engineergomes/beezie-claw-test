import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RevealOverlay } from '@/components/reveal/reveal-overlay'
import { createPull, ITEMS } from '@/lib/mock-data'
import { POST as swap } from '@/app/api/swap/route'
import { POST as finish } from '@/app/api/pull/finish/route'
import { walletOptions } from '@/services/wallet'
import { readPending, savePending } from '@/services/checkout'
import { useClawStore } from '@/lib/store'
import { Rarity } from '@/types'
import { topRarity } from '@/lib/format'

const wrap = (ui: React.ReactElement) =>
  render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>)
const future = new Date(Date.now() + 15 * 60_000).toISOString()

describe('topRarity', () => {
  it('picks the highest tier in the pull, base when empty', () => {
    expect(topRarity([ITEMS[3], ITEMS[0], ITEMS[2]])).toBe(Rarity.UltraRare)
    expect(topRarity([ITEMS[3]])).toBe(ITEMS[3].rarity)
    expect(topRarity()).toBe(Rarity.Base)
  })
})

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
    expect(screen.getAllByRole('button', { name: /^Select .* for swap$/ })).toHaveLength(3)
    expect(screen.getByText(/Expires in/)).toBeInTheDocument()
  })

  it('selects explicitly by pointer and keyboard, then swaps only that selection through the API', async () => {
    const result = createPull('gold', 3, crypto.randomUUID())
    const item = result.items[0]
    const client = new QueryClient()

    client.setQueryData(walletOptions.queryKey, { beezie: 100, external: 50 })
    const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      const request = new Request(`http://localhost${url}`, init)

      if (url === '/api/swap') return swap(request)
      if (url === '/api/pull/finish') return finish(request)

      throw new Error(`Unexpected request: ${url}`)
    })

    vi.stubGlobal('fetch', fetchMock)
    useClawStore.getState().startVideo(result)
    useClawStore.getState().showReveal()
    render(
      <QueryClientProvider client={client}>
        <RevealOverlay />
      </QueryClientProvider>,
    )
    const user = userEvent.setup()

    await user.click(screen.getByRole('button', { name: `Select ${item.name} for swap` }))
    expect(useClawStore.getState().selected).toEqual([item.id])
    expect(screen.getByRole('button', { name: `Deselect ${item.name} for swap` })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    screen.getByRole('button', { name: `Deselect ${item.name}` }).focus()
    await user.keyboard('{Enter}')
    expect(useClawStore.getState().selected).toEqual([])
    screen.getByRole('button', { name: `Select ${item.name} for swap` }).focus()
    await user.keyboard(' ')
    expect(useClawStore.getState().selected).toEqual([item.id])
    expect(fetchMock).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: /^Swap 1 for/ }))
    await waitFor(() => expect(useClawStore.getState().flow).toBe('idle'))
    expect(JSON.parse(fetchMock.mock.calls[0][1].body as string)).toEqual({
      pullId: result.pullId,
      itemIds: [item.id],
    })
    expect(client.getQueryData(walletOptions.queryKey)).toEqual({
      beezie: 100 + item.swapValue,
      external: 50,
    })
    await waitFor(() =>
      expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/swap', '/api/pull/finish']),
    )
  })

  it('swaps once and returns to idle, guarding against double submit', async () => {
    let release!: () => void
    const held = new Promise<void>((resolve) => {
      release = resolve
    })
    const fetchMock = vi.fn(async (url: string) => {
      if (url === '/api/swap') await held

      return new Response(JSON.stringify({ ok: true, credited: 100 }), {
        headers: { 'content-type': 'application/json' },
      })
    })

    vi.stubGlobal('fetch', fetchMock)
    savePending({ machineId: 'gold', quantity: 1, paymentMethod: 'beezie', signature: 'sig' })
    useClawStore.getState().startVideo({ pullId: 'p', items: [ITEMS[0]], expiresAt: future })
    useClawStore.getState().showReveal()
    wrap(<RevealOverlay />)

    const button = screen.getByRole('button', { name: 'Swap Now' })

    await userEvent.click(button)
    await userEvent.click(button)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(useClawStore.getState().flow).toBe('reveal')

    release()
    await waitFor(() => expect(useClawStore.getState().flow).toBe('idle'))
    expect(useClawStore.getState().pull).toBeNull()
    expect(readPending()).toBeNull() // settled: a reload must not resume this pull again
    // One swap, then one finish (feed entry); the second click while pending must not add a swap.
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual(['/api/swap', '/api/pull/finish'])
  })
})
