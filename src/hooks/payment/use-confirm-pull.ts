'use client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useClawStore } from '@/lib/store'
import type { Machine, PaymentMethod, Wallet } from '@/types'
import { clearPending, payWithWallet, readPending, savePending } from '@/services/checkout'
import { postPull } from '@/services/pulls'
import { walletOptions } from '@/services/wallet'
import { useOrderSummary } from '@/hooks/payment/use-order-summary'

// The "What you can pull" modal stays up at least this long so it never flashes, and at most
// VIDEO_TIMEOUT_MS waiting for the reveal clip to buffer before playing it anyway.
export const MIN_DWELL_MS = 5000
export const VIDEO_TIMEOUT_MS = 8000

type Checkout = {
  machineId: string
  quantity: number
  paymentMethod: PaymentMethod
  total: number
  signature?: string
}

// One checkout at a time, so one module-level controller shared by every caller (confirm button, modal close).
let abort: AbortController | null = null

/**
 * The whole checkout flow, from "Confirm" to the reveal video.
 *
 * `start(req)` pays with the chosen method, saves the payment signature to
 * localStorage, asks `/api/pull` for the items, waits for the reveal clip to
 * buffer, then starts the video. If fetching the items fails after payment, the
 * signature is kept and `resume()` retries without paying again; `resume()` is
 * also what the page calls on mount to recover from a reload. `cancel()` aborts
 * while the wallet popup is open. Only one checkout can run at a time.
 *
 * Used directly by the preparing modal (cancel) and through `useConfirmPull`
 * and `useResumePull`.
 */
export function useCheckout() {
  const queryClient = useQueryClient()
  const checkout = useMutation({
    mutationFn: async (req: Checkout) => {
      const { setStage } = useClawStore.getState()
      // A resumed pull (signature from localStorage) already paid; skip straight to fulfilment.
      const signature =
        req.signature ?? (await payWithWallet(req.paymentMethod, setStage, abort?.signal))

      setStage('fulfilling')

      if (
        !savePending({
          machineId: req.machineId,
          quantity: req.quantity,
          paymentMethod: req.paymentMethod,
          signature,
        })
      ) {
        toast.warning('Recovery could not be saved', {
          description:
            'Keep this page open. Your payment can still be retried here without paying again.',
        })
      }
      // Payment succeeded even if fulfillment fails; a signature-only retry must not debit again.
      if (!req.signature && req.paymentMethod !== 'card') {
        const walletKey = req.paymentMethod

        queryClient.setQueryData<Wallet>(
          walletOptions.queryKey,
          (wallet) => wallet && { ...wallet, [walletKey]: wallet[walletKey] - req.total },
        )
      }

      let dwellTimer: ReturnType<typeof setTimeout> | undefined
      let videoTimer: ReturnType<typeof setTimeout> | undefined
      let unsubscribe = () => {}

      try {
        const ready = new Promise<void>((resolve) => {
          if (useClawStore.getState().isVideoReady) return resolve()

          const done = () => {
            clearTimeout(videoTimer)
            unsubscribe()
            resolve()
          }

          unsubscribe = useClawStore.subscribe((state) => {
            if (state.isVideoReady) done()
          })
          videoTimer = setTimeout(done, VIDEO_TIMEOUT_MS)
        })
        const [result] = await Promise.all([
          postPull({
            machineId: req.machineId,
            quantity: req.quantity,
            paymentMethod: req.paymentMethod,
            signature,
          }),
          new Promise<void>((resolve) => {
            dwellTimer = setTimeout(resolve, MIN_DWELL_MS)
          }),
          ready,
        ])

        return result
      } finally {
        clearTimeout(dwellTimer)
        clearTimeout(videoTimer)
        unsubscribe()
      }
    },
    onSuccess: (result) => {
      // TODO: clear only after Keep/Swap so a reload during the video or reveal can bring the pull back.
      clearPending()
      useClawStore.getState().startVideo(result)
    },
    onError: (error) => {
      if (error instanceof DOMException && error.name === 'AbortError') return // user closed the popup

      const { stage, openPayment } = useClawStore.getState()

      // Past signing the payment may have gone through: keep the pending signature so a retry/reload resumes it.
      toast.error(stage === 'fulfilling' ? 'Could not fetch your pull' : 'Payment failed', {
        description: 'Please try again.',
        action:
          stage === 'fulfilling'
            ? {
                label: 'Retry',
                onClick: () => {
                  resume()
                },
              }
            : undefined,
      })

      if (stage !== 'fulfilling') clearPending()

      openPayment()
    },
  })

  function resume() {
    const pending = readPending()

    if (!pending) return false
    if (useClawStore.getState().flow === 'preparing') return true

    useClawStore.getState().startPreparing('fulfilling')
    checkout.mutate({ ...pending, total: 0 })

    return true
  }

  function start(req: Checkout) {
    if (useClawStore.getState().flow === 'preparing' || resume()) return

    abort = new AbortController()
    useClawStore
      .getState()
      .startPreparing(req.paymentMethod === 'external' ? 'signing' : 'confirming')
    checkout.mutate(req)
  }

  function cancel() {
    abort?.abort(new DOMException('Cancelled', 'AbortError'))
    useClawStore.getState().cancelPreparing()
  }

  return { isPending: checkout.isPending, start, cancel, resume }
}

/**
 * The "Confirm" button of the payment modal.
 *
 * Gathers the current order (machine, quantity, promo-applied total, payment
 * method) and starts checkout with it. `isPending` is true while the checkout
 * runs so the button can disable itself.
 */
export function useConfirmPull(machine: Machine) {
  const { quantity, total } = useOrderSummary(machine)
  const method = useClawStore((state) => state.paymentMethod)
  const { isPending, start } = useCheckout()
  const confirm = () => start({ machineId: machine.id, quantity, paymentMethod: method, total })

  return { isPending, confirm }
}
