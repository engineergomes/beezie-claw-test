'use client'
import { Dialog } from 'radix-ui'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { postSwap, recentPullsOptions, walletOptions } from '@/lib/api'
import { useClawStore } from '@/lib/store'
import type { Item, Pull, Wallet } from '@/lib/types'
import { RevealMulti } from './reveal-multi'
import { RevealSingle } from './reveal-single'

export function useFinishReveal() {
  const qc = useQueryClient()
  const pull = useClawStore((s) => s.pull)
  const reset = useClawStore((s) => s.reset)
  const swap = useMutation({ mutationFn: postSwap })
  const [busy, setBusy] = useState(false)
  const busyRef = useRef(false)

  const finish = async (items: Item[], swapIds: string[] = []) => {
    if (!pull || busyRef.current) return
    busyRef.current = true
    setBusy(true)
    try {
      if (swapIds.length) {
        const r = await swap.mutateAsync({ pullId: pull.pullId, itemIds: swapIds })
        toast.success('Swap success', { description: `Credited ${r.credited.toLocaleString('en-US')} to your wallet.` })
        qc.setQueryData<Wallet>(walletOptions.queryKey, (w) => w && { ...w, beezie: w.beezie + r.credited })
      }
      qc.setQueryData<Pull[]>(recentPullsOptions.queryKey, (prev = []) => [
        ...items.map((item, i) => ({ id: `${pull.pullId}-${i}`, item, user: 'You', price: item.swapValue, at: new Date().toISOString() })),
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

export function RevealOverlay() {
  const flow = useClawStore((s) => s.flow)
  const pull = useClawStore((s) => s.pull)
  const { finish, busy } = useFinishReveal()
  const open = flow === 'reveal' && !!pull
  if (!open) return null
  const items = pull.items

  return (
    <Dialog.Root open onOpenChange={(o) => { if (!o) void finish(items) }}>
      <Dialog.Portal>
        <Dialog.Content className="fixed inset-0 z-50 flex flex-col bg-background outline-none md:inset-4 md:rounded-2xl md:border md:border-border">
          <Dialog.Title className="sr-only">Your pull</Dialog.Title>
          <Dialog.Description className="sr-only">{items.length === 1 ? 'You pulled one item.' : `You pulled ${items.length} items.`}</Dialog.Description>
          <Dialog.Close aria-label="Close" className="absolute top-4 right-4 z-10 rounded-md p-1 text-muted-foreground hover:text-foreground">
            <X className="size-5" />
          </Dialog.Close>
          {items.length === 1 ? <RevealSingle item={items[0]} busy={busy} onFinish={finish} /> : <RevealMulti items={items} expiresAt={pull.expiresAt} busy={busy} onFinish={finish} />}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
