import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { ClawPage } from '@/components/claw/claw-page'
import { Header } from '@/components/header'
import { machinesOptions, recentPullsOptions, topItemsOptions, walletOptions } from '@/lib/api'
import { getMachines, getRecentPulls, getTopItems, getWallet } from '@/lib/mock-data'
import { getQueryClient } from '@/lib/query-client'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const qc = getQueryClient()
  // Server-side: read fixtures directly instead of fetching our own route handlers.
  await Promise.all([
    qc.prefetchQuery({ ...machinesOptions, queryFn: getMachines }),
    qc.prefetchQuery({ ...topItemsOptions, queryFn: getTopItems }),
    qc.prefetchQuery({ ...recentPullsOptions, queryFn: getRecentPulls }),
    qc.prefetchQuery({ ...walletOptions, queryFn: getWallet }),
  ])
  return (
    <HydrationBoundary state={dehydrate(qc)}>
      <Header />
      <ClawPage />
    </HydrationBoundary>
  )
}
