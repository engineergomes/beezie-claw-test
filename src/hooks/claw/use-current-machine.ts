'use client'
import { useClawStore } from '@/lib/store'
import { useMachines } from '@/hooks/queries/use-machines'

export function useCurrentMachine() {
  const machineId = useClawStore((state) => state.machineId)
  const { data: machines = [] } = useMachines()
  return machines.find((machine) => machine.id === machineId) ?? machines[0]
}
