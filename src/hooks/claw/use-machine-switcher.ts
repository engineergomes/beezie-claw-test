'use client'
import { useClawStore } from '@/lib/store'
import { useQuery } from '@tanstack/react-query'
import { machinesOptions } from '@/services/machines'

/**
 * Data for the "switch machine" dropdown in the hero.
 *
 * Returns every machine except the current one (`others`) and `setMachine`, the
 * store action that selects a new one. Selecting a machine also resets quantity
 * and promo, so the next pull starts clean.
 */
export function useMachineSwitcher(currentId: string) {
  const setMachine = useClawStore((state) => state.setMachine)
  const { data: machines = [] } = useQuery(machinesOptions)
  const others = machines.filter((machine) => machine.id !== currentId)

  return { others, setMachine }
}
