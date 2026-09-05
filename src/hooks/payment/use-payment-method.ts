'use client'
import { useEffect } from 'react'
import { usd } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Machine, PaymentMethod } from '@/lib/types'
import { useOrderSummary } from '@/hooks/payment/use-order-summary'
import { useWallet } from '@/hooks/queries/use-wallet'

export type PaymentTab = 'wallet' | 'card'

export function usePaymentMethod(machine: Machine) {
  // TODO(perf): Derive this once in PaymentModal and pass the view model to its four consumers;
  // CSS-hidden mobile/desktop children still install duplicate query observers and fallback effects.
  // TODO(quality): Expose loading/error separately from insufficient funds and block wallet confirm
  // until the balance is known; undefined data currently counts as sufficient.
  const { data: wallet } = useWallet()
  const { total } = useOrderSummary(machine)
  const method = useClawStore((state) => state.paymentMethod)
  const setMethod = useClawStore((state) => state.setPaymentMethod)
  const balance = method === 'card' ? undefined : wallet?.[method]
  const insufficient = balance !== undefined && balance < total
  // Wallets that can't cover the total are disabled; if the selected one becomes disabled
  // (qty/promo changed, or it was the default) fall back to card so Confirm stays reachable.
  useEffect(() => {
    if (insufficient) setMethod('card')
  }, [insufficient, setMethod])
  const wallets: { value: PaymentMethod; label: string; amount: string; disabled: boolean }[] = [
    {
      value: 'beezie',
      label: 'Beezie wallet',
      amount: wallet ? usd(wallet.beezie) : '',
      disabled: !!wallet && wallet.beezie < total,
    },
    {
      value: 'external',
      label: 'External wallet',
      amount: wallet ? usd(wallet.external) : '',
      disabled: !!wallet && wallet.external < total,
    },
  ]
  return {
    method,
    setMethod,
    tab: (method === 'card' ? 'card' : 'wallet') as PaymentTab,
    setTab: (tab: PaymentTab) =>
      setMethod(tab === 'card' ? 'card' : (wallets.find((wallet) => !wallet.disabled)?.value ?? 'card')),
    wallets,
    insufficient,
  }
}
