'use client'
import { useClawStore } from '@/lib/store'
import { useQuery } from '@tanstack/react-query'
import { machinesOptions } from '@/services/machines'

/**
 * Which claw machine the page is showing right now.
 *
 * The store only keeps the machine id; this hook joins it with the machines query
 * and returns the full `Machine` object. Falls back to the first machine if the
 * id is unknown, and returns `undefined` until the machines query has data.
 *
 * Used by `ClawPageView` to pass the machine down to the hero, panel and modals.
 */
export function useCurrentMachine() {
  const machineId = useClawStore((state) => state.machineId)
  const { data: machines = [] } = useQuery(machinesOptions)

  return machines.find((machine) => machine.id === machineId) ?? machines[0]
}
