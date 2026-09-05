import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { toast } from 'sonner'
import { MIN_DWELL_MS, VIDEO_TIMEOUT_MS, useCheckout } from '@/hooks/payment/use-checkout'
import { useClawStore } from '@/lib/store'
import { clearPending, payWithWallet, readPending } from '@/services/checkout'
import { postPull } from '@/services/pulls'
import { walletOptions } from '@/services/wallet'

vi.mock('@/services/checkout', async (original) => ({
  ...(await original<typeof import('@/services/checkout')>()),
  payWithWallet: vi.fn(),
}))
vi.mock('@/services/pulls', () => ({ postPull: vi.fn() }))
vi.mock('sonner', () => ({ toast: { error: vi.fn(), warning: vi.fn() } }))

const request = { machineId: 'gold', quantity: 1, paymentMethod: 'beezie' as const, total: 500 }
const pull = { pullId: 'result', items: [], expiresAt: '2026-09-05T00:00:00Z' }

beforeEach(() => {
  vi.useFakeTimers()
  vi.clearAllMocks()
  clearPending()
  useClawStore.setState(useClawStore.getInitialState())
  useClawStore.getState().setVideoReady()
  vi.mocked(payWithWallet).mockImplementation(async (_method, onStage) => {
    onStage('confirming')

    return 'paid-signature'
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.clearAllTimers()
  vi.useRealTimers()
  clearPending()
})

it.each(['toast', 'confirm'])(
  'recovers failed fulfillment through %s without a second payment or debit',
  async (retry) => {
    const client = new QueryClient()

    client.setQueryData(walletOptions.queryKey, { beezie: 2500, external: 50 })
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    )

    vi.mocked(postPull).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(pull)
    const first = renderHook(useCheckout, { wrapper })

    await act(async () => {
      first.result.current.start(request)
      await vi.advanceTimersByTimeAsync(10)
    })
    expect(useClawStore.getState().flow).toBe('payment')
    expect(readPending()?.signature).toBe('paid-signature')
    expect(client.getQueryData(walletOptions.queryKey)).toEqual({ beezie: 2000, external: 50 })
    const action = vi.mocked(toast.error).mock.calls[0][1]?.action

    if (!action || typeof action !== 'object' || !('onClick' in action))
      throw new Error('Expected a retry action')

    first.unmount() // PaymentModal remounts its confirmation control on return to payment.
    const next = renderHook(useCheckout, { wrapper })

    await act(async () => {
      if (retry === 'toast') action.onClick({} as React.MouseEvent<HTMLButtonElement>)
      else next.result.current.start(request)

      action.onClick({} as React.MouseEvent<HTMLButtonElement>) // stale/repeated action while resuming
      await vi.advanceTimersByTimeAsync(MIN_DWELL_MS + 10)
    })
    expect(payWithWallet).toHaveBeenCalledTimes(1)
    expect(postPull).toHaveBeenCalledTimes(2)
    expect(vi.mocked(postPull).mock.calls[1][0]).toEqual(vi.mocked(postPull).mock.calls[0][0])
    expect(client.getQueryData(walletOptions.queryKey)).toEqual({ beezie: 2000, external: 50 })
    expect(useClawStore.getState().flow).toBe('video')
    expect(readPending()?.signature).toBe('paid-signature') // kept until the reveal closes
  },
)

it('returns a failed confirmation to payment without debiting or retaining a pending pull', async () => {
  const client = new QueryClient()

  client.setQueryData(walletOptions.queryKey, { beezie: 2500, external: 50 })
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )

  vi.mocked(payWithWallet).mockRejectedValueOnce(new Error('payment rejected'))
  const { result } = renderHook(useCheckout, { wrapper })

  await act(async () => {
    result.current.start(request)
    await vi.advanceTimersByTimeAsync(10)
  })
  expect(useClawStore.getState().flow).toBe('payment')
  expect(postPull).not.toHaveBeenCalled()
  expect(readPending()).toBeNull()
  expect(client.getQueryData(walletOptions.queryKey)).toEqual({ beezie: 2500, external: 50 })
})

it('warns on unavailable storage and retries the in-memory payment after remount', async () => {
  const client = new QueryClient()
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )

  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('quota exceeded')
  })
  vi.mocked(postPull).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(pull)
  const first = renderHook(useCheckout, { wrapper })

  await act(async () => {
    first.result.current.start(request)
    await vi.advanceTimersByTimeAsync(10)
  })
  expect(toast.warning).toHaveBeenCalledWith('Recovery could not be saved', expect.anything())
  expect(readPending()?.signature).toBe('paid-signature')
  first.unmount()
  const next = renderHook(useCheckout, { wrapper })

  await act(async () => {
    next.result.current.start(request)
    await vi.advanceTimersByTimeAsync(MIN_DWELL_MS + 10)
  })
  expect(payWithWallet).toHaveBeenCalledTimes(1)
  expect(postPull).toHaveBeenCalledTimes(2)
  expect(useClawStore.getState().flow).toBe('video')
  expect(readPending()?.signature).toBe('paid-signature')
})

it.each(['failure', 'ready', 'timeout'])(
  'disposes fulfillment timers and the video listener on %s',
  async (outcome) => {
    const client = new QueryClient()
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    )

    useClawStore.setState({ isVideoReady: false })

    if (outcome === 'failure') vi.mocked(postPull).mockRejectedValueOnce(new Error('offline'))
    else vi.mocked(postPull).mockResolvedValue(pull)

    const { result } = renderHook(useCheckout, { wrapper })
    const subscribe = useClawStore.subscribe
    const dispose = vi.fn()

    vi.spyOn(useClawStore, 'subscribe').mockImplementation((listener) => {
      const unsubscribe = subscribe(listener)

      return () => {
        dispose()
        unsubscribe()
      }
    })
    const schedule = vi.spyOn(globalThis, 'setTimeout')
    const cancel = vi.spyOn(globalThis, 'clearTimeout')

    await act(async () => {
      result.current.start(request)
      await vi.advanceTimersByTimeAsync(10)
    })
    const videoTimer =
      schedule.mock.results[
        schedule.mock.calls.findIndex(([, delay]) => delay === VIDEO_TIMEOUT_MS)
      ].value
    const dwellTimer =
      schedule.mock.results[schedule.mock.calls.findIndex(([, delay]) => delay === MIN_DWELL_MS)]
        .value

    if (outcome === 'ready') {
      act(() => useClawStore.getState().setVideoReady())
      expect(cancel).toHaveBeenCalledWith(videoTimer)
      expect(dispose).toHaveBeenCalled()
    }
    if (outcome !== 'failure') {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(VIDEO_TIMEOUT_MS)
      })
    }

    expect(cancel).toHaveBeenCalledWith(videoTimer)
    expect(cancel).toHaveBeenCalledWith(dwellTimer)
    expect(dispose).toHaveBeenCalled()
    expect(useClawStore.getState().flow).toBe(outcome === 'failure' ? 'payment' : 'video')
  },
)
