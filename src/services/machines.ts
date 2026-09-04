import { queryOptions } from '@tanstack/react-query'
import type { Machine } from '@/lib/types'
import { fetchJson } from './http'

export const fetchMachines = () => fetchJson<Machine[]>('/api/machines')

export const machinesOptions = queryOptions({ queryKey: ['machines'], queryFn: fetchMachines, refetchInterval: 5_000 })
