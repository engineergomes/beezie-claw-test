import { useQuery } from '@tanstack/react-query'
import { walletOptions } from '@/services/wallet'

/**
 * The user's balances: Beezie wallet and external wallet.
 *
 * Shown in the header and used to decide which wallets can pay for a pull.
 * Checkout and swaps update it in place so the header animates the change.
 */
export const useWallet = () => useQuery(walletOptions)
