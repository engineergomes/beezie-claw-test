'use client'
import { computeTotal } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Machine } from '@/lib/types'

/**
 * The numbers shown in the order summary of the payment modal.
 *
 * Combines the machine price with the quantity and promo from the store and
 * returns `quantity`, `promo`, the discounted `total` and the `points` the user
 * earns. Also used by checkout and by the payment-method hook so every
 * screen agrees on the same total.
 */
export function useOrderSummary(machine: Machine) {
  const quantity = useClawStore((state) => state.quantity)
  const promo = useClawStore((state) => state.promo)
  return {
    quantity,
    promo,
    total: computeTotal(machine.price, quantity, promo?.discount ?? 0),
    points: machine.points * quantity,
  }
}
