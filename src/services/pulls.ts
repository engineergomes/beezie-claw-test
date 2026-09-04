import { queryOptions } from '@tanstack/react-query'
import type { PaymentMethod, Pull, PullResult, SwapResult } from '@/lib/types'
import { fetchJson, postJson } from './http'

export type PullRequest = { machineId: string; qty: number; paymentMethod: PaymentMethod }
export type SwapRequest = { pullId: string; itemIds: string[] }

export const fetchRecentPulls = () => fetchJson<Pull[]>('/api/pulls/recent')
export const postPull = (body: PullRequest) => postJson<PullResult>('/api/pull', body)
export const postSwap = (body: SwapRequest) => postJson<SwapResult>('/api/swap', body)

export const recentPullsOptions = queryOptions({ queryKey: ['recent-pulls'], queryFn: fetchRecentPulls })
