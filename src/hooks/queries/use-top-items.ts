import { useQuery } from '@tanstack/react-query'
import { topItemsOptions } from '@/services/items'

export const useTopItems = () => useQuery(topItemsOptions)
