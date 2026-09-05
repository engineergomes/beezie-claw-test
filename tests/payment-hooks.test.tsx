import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useOrderSummary } from '@/hooks/payment/use-order-summary'
import { usePaymentMethod } from '@/hooks/payment/use-payment-method'
import { walletOptions } from '@/services/wallet'
import { MACHINES } from '@/lib/mock-data'
import { useClawStore } from '@/lib/store'

const machine = { ...MACHINES[0], price: 100, points: 5 }

beforeEach(() => {
  useClawStore.getState().reset()
  useClawStore.getState().setPaymentMethod('beezie')
})

describe('useOrderSummary', () => {
  it('derives total and points from store', () => {
    useClawStore.getState().setQuantity(3)
    useClawStore.getState().setPromo({ code: 'X', discount: 0.1 })
    const { result } = renderHook(() => useOrderSummary(machine))

    expect(result.current.total).toBe(270)
    expect(result.current.points).toBe(15)
  })
})

describe('usePaymentMethod', () => {
  it('chooses external when it is the only eligible wallet', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })

    queryClient.setQueryData(walletOptions.queryKey, { beezie: 50, external: 250 })
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    useClawStore.getState().setPaymentMethod('card')
    const { result } = renderHook(() => usePaymentMethod(machine), { wrapper })

    act(() => result.current.setTab('wallet'))
    expect(result.current.method).toBe('external')
    expect(result.current.isInsufficient).toBe(false)
  })
  it('disables wallets that cannot cover the total and falls back to card', () => {
    const queryClient = new QueryClient()

    queryClient.setQueryData(walletOptions.queryKey, { beezie: 250, external: 50 })
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )

    useClawStore.getState().setQuantity(3)
    const { result } = renderHook(() => usePaymentMethod(machine), { wrapper })

    expect(result.current.wallets.map((w) => w.disabled)).toEqual([true, true])
    expect(result.current.method).toBe('card')
    expect(result.current.isInsufficient).toBe(false)
    act(() => useClawStore.getState().setQuantity(2))
    expect(result.current.wallets.map((w) => w.disabled)).toEqual([false, true])
    act(() => result.current.setTab('wallet'))
    expect(result.current.method).toBe('beezie')
    expect(result.current.isInsufficient).toBe(false)
  })
})
