import { queryOptions } from '@tanstack/react-query'
import type { Item } from '@/types'
import { fetchJson } from './http'

export const fetchTopItems = () => fetchJson<Item[]>('/api/items/top')

// Top Items gallery and the "What you can pull" slideshow. Derived from the pull feed, so it polls on
// the same cadence as recent pulls.
export const topItemsOptions = queryOptions({
  queryKey: ['top-items'],
  queryFn: fetchTopItems,
  refetchInterval: 10_000,
})
