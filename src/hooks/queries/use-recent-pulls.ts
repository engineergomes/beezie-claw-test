import { useQuery } from '@tanstack/react-query'
import { recentPullsOptions } from '@/services/pulls'

export const useRecentPulls = () => useQuery(recentPullsOptions)
