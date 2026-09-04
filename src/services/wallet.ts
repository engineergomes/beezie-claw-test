import { queryOptions } from '@tanstack/react-query'
import type { Wallet } from '@/lib/types'
import { fetchJson } from './http'

export const fetchWallet = () => fetchJson<Wallet>('/api/wallet')

export const walletOptions = queryOptions({ queryKey: ['wallet'], queryFn: fetchWallet })
