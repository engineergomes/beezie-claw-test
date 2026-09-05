import { useQuery } from '@tanstack/react-query'
import { machinesOptions } from '@/services/machines'

/** Machines with live odds; polls every 5s. */
export const useMachines = () => useQuery(machinesOptions)
