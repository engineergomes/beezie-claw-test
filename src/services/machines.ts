import { queryOptions } from '@tanstack/react-query'
import type { Machine } from '@/types'
import { fetchJson } from './http'

export const fetchMachines = () => fetchJson<Machine[]>('/api/machines')

// TODO: odds change only when stock changes (pull or restock), so a live feed should reuse the SSE stream
// described in services/pulls.ts: `pull` and `restock` events carry the updated Machine, and the
// client swaps it into this query with setQueryData (invalidate only on reconnect).
// Prefetched on the server; the 5s poll keeps the odds grid moving as stock changes.
export const machinesOptions = queryOptions({
  // TODO: stop polling while a modal hides the odds.
  queryKey: ['machines'],
  queryFn: fetchMachines,
  refetchInterval: 5_000,
})
