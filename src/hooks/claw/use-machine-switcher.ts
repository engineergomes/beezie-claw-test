'use client'
import { useClawStore } from '@/lib/store'
import { useMachines } from '@/hooks/queries/use-machines'

export function useMachineSwitcher(currentId: string) {
  const setMachine = useClawStore((state) => state.setMachine)
  const { data: machines = [] } = useMachines()
  const others = machines.filter((machine) => machine.id !== currentId)
  return { others, setMachine }
}
