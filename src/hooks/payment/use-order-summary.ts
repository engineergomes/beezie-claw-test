'use client'
import { computeTotal } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Machine } from '@/lib/types'

export function useOrderSummary(machine: Machine) {
  const qty = useClawStore((state) => state.qty)
  const promo = useClawStore((state) => state.promo)
  return { qty, promo, total: computeTotal(machine.price, qty, promo?.discount ?? 0), points: machine.points * qty }
}
