'use client'
import { MAX_QTY, useClawStore } from '@/lib/store'

export function useQuantity() {
  const qty = useClawStore((state) => state.qty)
  const setQty = useClawStore((state) => state.setQty)
  return {
    qty,
    canDecrease: qty > 1,
    canIncrease: qty < MAX_QTY,
    decrease: () => setQty(qty - 1),
    increase: () => setQty(qty + 1),
  }
}
