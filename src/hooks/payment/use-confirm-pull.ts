'use client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useClawStore } from '@/lib/store'
import type { Machine, Wallet } from '@/lib/types'
import { postPull } from '@/services/pulls'
import { walletOptions } from '@/services/wallet'
import { useOrderSummary } from '@/hooks/payment/use-order-summary'

export function useConfirmPull(machine: Machine) {
  const queryClient = useQueryClient()
  const { qty, total } = useOrderSummary(machine)
  const method = useClawStore((state) => state.paymentMethod)
  const startVideo = useClawStore((state) => state.startVideo)
  const pull = useMutation({
    mutationFn: postPull,
    onSuccess: (result) => {
      if (method !== 'card') {
        const walletKey = method
        queryClient.setQueryData<Wallet>(walletOptions.queryKey, (wallet) => wallet && { ...wallet, [walletKey]: wallet[walletKey] - total })
      }
      startVideo(result)
    },
    onError: () => toast.error('Payment failed', { description: 'Please try again.' }),
  })
  return { pending: pull.isPending, confirm: () => pull.mutate({ machineId: machine.id, qty, paymentMethod: method }) }
}
