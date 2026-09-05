import { useQuery } from '@tanstack/react-query'
import { machinesOptions } from '@/services/machines'

/**
 * All claw machines with their current odds.
 *
 * Refetches every 5 seconds so the odds grid animates as stock changes.
 * Prefetched on the server, so the first render already has data.
 */
export const useMachines = () => useQuery(machinesOptions)
