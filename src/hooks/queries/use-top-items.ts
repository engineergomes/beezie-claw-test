import { useQuery } from '@tanstack/react-query'
import { topItemsOptions } from '@/services/items'

/** Top items shown in the gallery and the preparing modal. */
export const useTopItems = () => useQuery(topItemsOptions)
