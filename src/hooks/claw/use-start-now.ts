'use client'
import { useClawStore } from '@/lib/store'
import type { Machine } from '@/lib/types'

/**
 * State for the "Start Now" button (desktop panel and mobile action bar).
 *
 * If the machine is isRestocking, the button is disabled and reads
 * "Restocking soon"; otherwise it reads "Start Now" and `openPayment`
 * opens the payment modal.
 */
export function useStartNow(machine: Machine) {
  const openPayment = useClawStore((state) => state.openPayment)
  const isRestocking = machine.status === 'restocking'
  return { isRestocking, label: isRestocking ? 'Restocking soon' : 'Start Now', openPayment }
}
