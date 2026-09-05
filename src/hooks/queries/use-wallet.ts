import { useQuery } from '@tanstack/react-query'
import { walletOptions } from '@/services/wallet'

/** Beezie and external wallet balances. */
export const useWallet = () => useQuery(walletOptions)
