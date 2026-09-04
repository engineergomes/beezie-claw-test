import { queryOptions } from '@tanstack/react-query'
import type { Item } from '@/lib/types'
import { fetchJson } from './http'

export const fetchTopItems = () => fetchJson<Item[]>('/api/items/top')

export const topItemsOptions = queryOptions({ queryKey: ['top-items'], queryFn: fetchTopItems })
