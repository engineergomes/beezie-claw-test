'use client'
import { useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useClawStore } from '@/lib/store'
import type { Item, Pull, Wallet } from '@/lib/types'
import { postSwap, recentPullsOptions } from '@/services/pulls'
import { walletOptions } from '@/services/wallet'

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
        const result = await swap.mutateAsync({ pullId: pull.pullId, itemIds: swapIds })
        toast.success('Swap success', { description: `Credited ${result.credited.toLocaleString('en-US')} to your wallet.` })
        queryClient.setQueryData<Wallet>(walletOptions.queryKey, (wallet) => wallet && { ...wallet, beezie: wallet.beezie + result.credited })
      }
      queryClient.setQueryData<Pull[]>(recentPullsOptions.queryKey, (prev = []) => [
        ...items.map((item, index) => ({ id: `${pull.pullId}-${index}`, item, user: 'You', price: item.swapValue, at: new Date().toISOString() })),
        ...prev,
      ])
      reset()
    } catch {
      toast.error('Swap failed', { description: 'Please try again.' })
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  return { finish, busy }
}
