'use client'
import { useClawStore } from '@/lib/store'
import { useMachines } from '@/hooks/queries/use-machines'

/** The other machines to switch to, plus the store action that selects one. */
export function useMachineSwitcher(currentId: string) {
  const setMachine = useClawStore((state) => state.setMachine)
  const { data: machines = [] } = useMachines()
  const others = machines.filter((machine) => machine.id !== currentId)
  return { others, setMachine }
}
