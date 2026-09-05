'use client'
import { useEffect } from 'react'
import { usd } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Machine, PaymentMethod } from '@/types'
import { useOrderSummary } from '@/hooks/payment/use-order-summary'
import { useWallet } from '@/hooks/queries/use-wallet'

export type PaymentTab = 'wallet' | 'card'

/**
 * Picking how to pay: Beezie wallet, external wallet or card.
 *
 * Returns the selected `method`, which `tab` (wallet/card) is active, and the
 * list of `wallets` with their balance and whether they can cover the order
 * total. If the selected wallet can no longer pay (quantity went up, promo was
 * removed) it automatically falls back to card so Confirm stays reachable.
 */
export function usePaymentMethod(machine: Machine) {
  // TODO: call this once in PaymentModal and pass the result down; four children run it today.
  // TODO: while the wallet is still loading, don't let the user confirm with it.
  const { data: wallet } = useWallet()
  const { total } = useOrderSummary(machine)
  const method = useClawStore((state) => state.paymentMethod)
  const setMethod = useClawStore((state) => state.setPaymentMethod)
  const balance = method === 'card' ? undefined : wallet?.[method]
  const isInsufficient = balance !== undefined && balance < total

  // Wallets that can't cover the total are disabled; if the selected one becomes disabled
  // (quantity/promo changed, or it was the default) fall back to card so Confirm stays reachable.
  useEffect(() => {
    if (isInsufficient) setMethod('card')
  }, [isInsufficient, setMethod])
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
  const tab: PaymentTab = method === 'card' ? 'card' : 'wallet'
  // Switching to the wallet tab picks the first wallet that can pay.
  const setTab = (next: PaymentTab) =>
    setMethod(
      next === 'card' ? 'card' : (wallets.find((wallet) => !wallet.disabled)?.value ?? 'card'),
    )

  return {
    method,
    setMethod,
    tab,
    setTab,
    wallets,
    isInsufficient,
  }
}
