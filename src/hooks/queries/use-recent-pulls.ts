import { useQuery } from '@tanstack/react-query'
import { recentPullsOptions } from '@/services/pulls'

/**
 * The "Recent Pulls" feed: the latest items pulled by any user.
 *
 * Refetches every 10 seconds. Your own pulls are added to this list when you
 * close the reveal, so they appear at the top right away.
 */
export const useRecentPulls = () => useQuery(recentPullsOptions)
