import { useQuery } from '@tanstack/react-query'
import { machinesOptions } from '@/services/machines'

export const useMachines = () => useQuery(machinesOptions)
