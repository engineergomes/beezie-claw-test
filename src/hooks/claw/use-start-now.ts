'use client'
import { useClawStore } from '@/lib/store'
import type { Machine } from '@/lib/types'

export function useStartNow(machine: Machine) {
  const openPayment = useClawStore((state) => state.openPayment)
  const restocking = machine.status === 'restocking'
  return { restocking, label: restocking ? 'Restocking soon' : 'Start Now', openPayment }
}
