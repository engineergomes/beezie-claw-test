'use client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useClawStore } from '@/lib/store'
import type { Machine, PaymentMethod, Wallet } from '@/lib/types'
import { clearPending, payWithWallet, readPending, savePending } from '@/services/checkout'
import { postPull } from '@/services/pulls'
import { walletOptions } from '@/services/wallet'
import { useOrderSummary } from '@/hooks/payment/use-order-summary'

// The "What you can pull" modal stays up at least this long so it never flashes, and at most
// VIDEO_TIMEOUT_MS waiting for the reveal clip to buffer before playing it anyway.
export const MIN_DWELL_MS = 5000
export const VIDEO_TIMEOUT_MS = 8000

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const videoReady = () =>
  new Promise<void>((resolve) => {
    if (useClawStore.getState().videoReady) return resolve()
    const unsub = useClawStore.subscribe((state) => { if (state.videoReady) { unsub(); resolve() } })
    void wait(VIDEO_TIMEOUT_MS).then(() => { unsub(); resolve() })
  })

type Checkout = { machineId: string; qty: number; paymentMethod: PaymentMethod; total: number; signature?: string }

// ponytail: one checkout at a time, so one module-level controller shared by every caller (confirm button, modal close).
let abort: AbortController | null = null

/** The checkout mutation itself; machine-agnostic so the resume-on-reload path and the modal can share it. */
export function useCheckout() {
  const queryClient = useQueryClient()
  const checkout = useMutation({
    mutationFn: async (req: Checkout) => {
      const { setStage } = useClawStore.getState()
      // A resumed pull (signature from localStorage) already paid; skip straight to fulfilment.
      const signature = req.signature ?? (await payWithWallet(req.paymentMethod, setStage, abort?.signal))
      setStage('fulfilling')
      savePending({ machineId: req.machineId, qty: req.qty, paymentMethod: req.paymentMethod, signature })
      const [result] = await Promise.all([
        postPull({ machineId: req.machineId, qty: req.qty, paymentMethod: req.paymentMethod, signature }),
        wait(MIN_DWELL_MS),
        videoReady(),
      ])
      return { result, paid: !req.signature }
    },
    onSuccess: ({ result, paid }, req) => {
      clearPending()
      if (paid && req.paymentMethod !== 'card') {
        const walletKey = req.paymentMethod
        queryClient.setQueryData<Wallet>(walletOptions.queryKey, (wallet) => wallet && { ...wallet, [walletKey]: wallet[walletKey] - req.total })
      }
      useClawStore.getState().startVideo(result)
    },
    onError: (error) => {
      if (error instanceof DOMException && error.name === 'AbortError') return // user closed the popup
      const { stage, cancelPreparing } = useClawStore.getState()
      // Past signing the payment may have gone through: keep the pending signature so a retry/reload resumes it.
      toast.error(stage === 'fulfilling' ? 'Could not fetch your pull' : 'Payment failed', { description: 'Please try again.' })
      if (stage !== 'fulfilling') clearPending()
      cancelPreparing()
    },
  })

  return {
    pending: checkout.isPending,
    start: (req: Checkout) => {
      abort = new AbortController()
      useClawStore.getState().startPreparing(req.paymentMethod === 'external' ? 'signing' : 'confirming')
      checkout.mutate(req)
    },
    cancel: () => {
      abort?.abort(new DOMException('Cancelled', 'AbortError'))
      useClawStore.getState().cancelPreparing()
    },
    resume: () => {
      const pending = readPending()
      if (!pending) return false
      useClawStore.getState().startPreparing('fulfilling')
      checkout.mutate({ ...pending, total: 0 })
      return true
    },
  }
}

export function useConfirmPull(machine: Machine) {
  const { qty, total } = useOrderSummary(machine)
  const method = useClawStore((state) => state.paymentMethod)
  const { pending, start } = useCheckout()
  return { pending, confirm: () => start({ machineId: machine.id, qty, paymentMethod: method, total }) }
}
