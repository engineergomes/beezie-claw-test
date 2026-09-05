import { queryOptions } from '@tanstack/react-query'
import type { PaymentMethod, Pull, PullResult, SwapResult } from '@/lib/types'
import { fetchJson, postJson } from './http'

export type PullRequest = { machineId: string; quantity: number; paymentMethod: PaymentMethod; signature: string }
export type SwapRequest = { pullId: string; itemIds: string[] }

export const fetchRecentPulls = () => fetchJson<Pull[]>('/api/pulls/recent')
export const postPull = (body: PullRequest) => postJson<PullResult>('/api/pull', body)
export const postSwap = (body: SwapRequest) => postJson<SwapResult>('/api/swap', body)
export const postFinish = (pullId: string) => postJson<{ recorded: boolean }>('/api/pull/finish', { pullId })

// Polls every 10s like the reference site.
// TODO: if the backend can push, one SSE stream (`/api/stream?clawId=`) with typed events and payloads:
//   event: pull     data: Pull     -> setQueryData(recentPullsOptions.queryKey, prev => dedupe by id, prepend, keep 50)
//                                     and replace the Machine in machinesOptions (odds move with stock)
//   event: restock  data: Machine  -> replace the Machine in machinesOptions
// Payload is the normal path (one hop, no extra request). Invalidate both queries once on EventSource
// `open` so a reconnect heals any events missed while offline. Share Pull/Machine types with the REST
// routes so cache and stream never diverge. Real site caches odds for 5 min and has no live odds.
export const recentPullsOptions = queryOptions({
  queryKey: ['recent-pulls'],
  queryFn: fetchRecentPulls,
  refetchInterval: 10_000,
})
