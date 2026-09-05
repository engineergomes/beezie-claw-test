'use client'
import { MAX_QTY, useClawStore } from '@/lib/store'

/**
 * The "how many pulls" stepper.
 *
 * Reads `qty` from the store and returns `increase`/`decrease` actions plus
 * `canIncrease`/`canDecrease` flags so the buttons can disable at the limits
 * (1 to `MAX_QTY`).
 */
export function useQuantity() {
  const qty = useClawStore((state) => state.qty)
  const setQty = useClawStore((state) => state.setQty)
  const canDecrease = qty > 1
  const canIncrease = qty < MAX_QTY
  const decrease = () => setQty(qty - 1)
  const increase = () => setQty(qty + 1)
  return { qty, canDecrease, canIncrease, decrease, increase }
}
