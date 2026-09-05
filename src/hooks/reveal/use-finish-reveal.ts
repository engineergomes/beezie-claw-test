'use client'
import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { usd } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Wallet } from '@/types'
import { topItemsOptions } from '@/services/items'
import { postFinish, postSwap, recentPullsOptions } from '@/services/pulls'
import { clearPending } from '@/services/checkout'
import { walletOptions } from '@/services/wallet'

/**
 * What happens when the user leaves the reveal screen.
 *
 * `finish(swapIds)` swaps the given items for wallet credit (skipped when the
 * list is empty, i.e. "Keep"), closes the reveal, forgets the pending pull kept
 * for reload recovery, then records the pull so it shows up in the recent pulls
 * feed. `isBusy` is true while that runs; a second
 * call during that time is ignored so a double click can't swap twice.
 */
export function useFinishReveal() {
  const queryClient = useQueryClient()
  const pull = useClawStore((state) => state.pull)
  const reset = useClawStore((state) => state.reset)
  const swap = useMutation({ mutationFn: postSwap })
  const [isBusy, setIsBusy] = useState(false)
  const isBusyRef = useRef(false)

  const finish = async (swapIds: string[] = []) => {
    if (!pull || isBusyRef.current) return

    isBusyRef.current = true
    setIsBusy(true)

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
      clearPending() // the pull is settled; a reload no longer needs to resume it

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
      isBusyRef.current = false
      setIsBusy(false)
    }
  }

  return { finish, isBusy }
}
