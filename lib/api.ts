import { queryOptions } from '@tanstack/react-query'
import type { Item, Machine, PaymentMethod, PromoResult, Pull, PullResult, SwapResult, Wallet } from './types'

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { 'content-type': 'application/json', ...init?.headers } })
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${url} → ${res.status}`)
  return res.json()
}
const post = <T>(url: string, body: unknown) => json<T>(url, { method: 'POST', body: JSON.stringify(body) })

export const machinesOptions = queryOptions({
  queryKey: ['machines'],
  queryFn: () => json<Machine[]>('/api/machines'),
  refetchInterval: 5_000,
})
export const topItemsOptions = queryOptions({ queryKey: ['top-items'], queryFn: () => json<Item[]>('/api/items/top') })
export const recentPullsOptions = queryOptions({ queryKey: ['recent-pulls'], queryFn: () => json<Pull[]>('/api/pulls/recent') })
export const walletOptions = queryOptions({ queryKey: ['wallet'], queryFn: () => json<Wallet>('/api/wallet') })

export const postPull = (body: { machineId: string; qty: number; paymentMethod: PaymentMethod }) => post<PullResult>('/api/pull', body)
export const postSwap = (body: { pullId: string; itemIds: string[] }) => post<SwapResult>('/api/swap', body)
export const postPromo = (code: string) => post<PromoResult>('/api/promo', { code })
