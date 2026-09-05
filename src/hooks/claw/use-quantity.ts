'use client'
import { useClawStore } from '@/lib/store'
import { MAX_QUANTITY } from '@/types'

/**
 * The "how many pulls" stepper.
 *
 * Reads `quantity` from the store and returns `increase`/`decrease` actions plus
 * `canIncrease`/`canDecrease` flags so the buttons can disable at the limits
 * (1 to `MAX_QUANTITY`).
 */
export function useQuantity() {
  const quantity = useClawStore((state) => state.quantity)
  const setQuantity = useClawStore((state) => state.setQuantity)
  const canDecrease = quantity > 1
  const canIncrease = quantity < MAX_QUANTITY
  const decrease = () => setQuantity(quantity - 1)
  const increase = () => setQuantity(quantity + 1)

  return {
    quantity,
    canDecrease,
    canIncrease,
    decrease,
    increase,
  }
}
