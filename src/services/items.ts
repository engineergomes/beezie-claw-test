import { queryOptions } from '@tanstack/react-query'
import type { Item } from '@/lib/types'
import { fetchJson } from './http'

export const fetchTopItems = () => fetchJson<Item[]>('/api/items/top')

// Derived from the pull feed, so it polls on the same cadence as recent pulls.
export const topItemsOptions = queryOptions({
  queryKey: ['top-items'],
  queryFn: fetchTopItems,
  refetchInterval: 10_000,
})
