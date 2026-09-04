import { useQuery } from '@tanstack/react-query'
import { walletOptions } from '@/services/wallet'

export const useWallet = () => useQuery(walletOptions)
