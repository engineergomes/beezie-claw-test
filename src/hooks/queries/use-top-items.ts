import { useQuery } from '@tanstack/react-query'
import { topItemsOptions } from '@/services/items'

/**
 * The highest-value items in the machine, for the "Top Items" gallery and the
 * slideshow in the "What you can pull" modal while payment is processing.
 */
export const useTopItems = () => useQuery(topItemsOptions)
