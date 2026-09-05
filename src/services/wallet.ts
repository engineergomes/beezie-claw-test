import { queryOptions } from '@tanstack/react-query'
import type { Wallet } from '@/types'
import { fetchJson } from './http'

export const fetchWallet = () => fetchJson<Wallet>('/api/wallet')

// Shown in the header and used to pick which wallets can pay. Checkout and swaps update it in place
// (setQueryData) so the header animates the change.
export const walletOptions = queryOptions({ queryKey: ['wallet'], queryFn: fetchWallet })
