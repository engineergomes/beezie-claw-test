import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { ClawPageView } from '@/components/claw-page-view'
import { Header } from '@/components/header'
import { getMachines, getRecentPulls, getTopItems, getWallet } from '@/lib/mock-data'
import { getQueryClient } from '@/lib/query-client'
import { topItemsOptions } from '@/services/items'
import { machinesOptions } from '@/services/machines'
import { recentPullsOptions } from '@/services/pulls'
import { walletOptions } from '@/services/wallet'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const queryClient = getQueryClient()
  // Server-side: read fixtures directly instead of fetching our own route handlers.
  await Promise.all([
    queryClient.prefetchQuery({ ...machinesOptions, queryFn: getMachines }),
    queryClient.prefetchQuery({ ...topItemsOptions, queryFn: getTopItems }),
    queryClient.prefetchQuery({ ...recentPullsOptions, queryFn: () => getRecentPulls() }),
    queryClient.prefetchQuery({ ...walletOptions, queryFn: getWallet }),
  ])
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Header />
      <ClawPageView />
    </HydrationBoundary>
  )
}
