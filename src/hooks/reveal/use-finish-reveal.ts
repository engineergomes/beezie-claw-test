'use client'
import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { usd } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Item, Wallet } from '@/lib/types'
import { topItemsOptions } from '@/services/items'
import { postFinish, postSwap, recentPullsOptions } from '@/services/pulls'
import { walletOptions } from '@/services/wallet'

// TODO(quality): Remove the unused items argument from this type and all reveal callers;
// the hook already owns the pull. Express the async result as Promise<void>.
export type FinishReveal = (items: Item[], swapIds?: string[]) => void

export function useFinishReveal() {
  const queryClient = useQueryClient()
  const pull = useClawStore((state) => state.pull)
  const reset = useClawStore((state) => state.reset)
  const swap = useMutation({ mutationFn: postSwap })
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)

  const finish = async (items: Item[], swapIds: string[] = []) => {
    if (!pull || busyRef.current) return
    busyRef.current = true
    setBusy(true)
    try {
      if (swapIds.length) {
        const result = await swap.mutateAsync({
          pullId: pull.pullId,
          itemIds: swapIds,
        })
        toast.success('Swap success', {
          description: `Credited ${usd(result.credited)} to your wallet.`,
        })
        queryClient.setQueryData<Wallet>(
          walletOptions.queryKey,
          (wallet) =>
            wallet && {
              ...wallet,
              beezie: wallet.beezie + result.credited,
            },
        )
      }
      const { pullId } = pull
      reset()
      // Record the pull now that the reveal is closed, then refetch so the items enter the feed and top items.
      try {
        await postFinish(pullId)
      } catch {
        // Feed entry is cosmetic; the pull itself already succeeded.
      }
      void queryClient.invalidateQueries(recentPullsOptions)
      void queryClient.invalidateQueries(topItemsOptions)
    } catch {
      toast.error('Swap failed', { description: 'Please try again.' })
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  return { finish, busy }
}
