import { useQuery } from '@tanstack/react-query'
import { recentPullsOptions } from '@/services/pulls'

/** The recent pulls feed; polls every 10s. */
export const useRecentPulls = () => useQuery(recentPullsOptions)
