'use client'
import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { useEffect, useState } from 'react'
import { PreparingSlide } from './preparing-slide'
import { ProgressButton } from '@/components/ui/progress-button'
import { MIN_DWELL_MS, useCheckout } from '@/hooks/payment/use-checkout'
import { useQuery } from '@tanstack/react-query'
import { topItemsOptions } from '@/services/items'
import { spring } from '@/lib/motion'
import { useClawStore } from '@/lib/store'
import type { PrepareStage } from '@/types'

const CAPTION: Record<PrepareStage, string> = {
  signing: 'Confirm the transaction in your wallet.',
  confirming: 'Confirming your payment on Solana…',
  fulfilling: 'Payment received. Drawing your pull…',
}
const SLIDE_MS = 3000

export function PreparingModal() {
  const isOpen = useClawStore((state) => state.flow === 'preparing')
  const stage = useClawStore((state) => state.stage)
  const { cancel } = useCheckout()
  const { data: items = [] } = useQuery(topItemsOptions)
  const [index, setIndex] = useState(0)
  const canClose = stage === 'signing'

  useEffect(() => {
    if (!isOpen || items.length < 2) return

    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), SLIDE_MS)

    return () => clearInterval(id)
  }, [isOpen, items.length])

  const item = items[index % Math.max(items.length, 1)]

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(next) => !next && canClose && cancel()}>
      <AnimatePresence>
        {isOpen && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs"
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content
              asChild
              forceMount
              onEscapeKeyDown={(event) => !canClose && event.preventDefault()}
              onInteractOutside={(event) => !canClose && event.preventDefault()}
            >
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
                transition={spring.bouncy}
                className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-[360px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-4 overflow-hidden rounded-[14px] border border-border-strong bg-card p-5 text-sm outline-none"
              >
                <DialogPrimitive.Title className="text-sm font-semibold">
                  What you can pull
                </DialogPrimitive.Title>
                {canClose && (
                  <DialogPrimitive.Close
                    aria-label="Close"
                    className="absolute top-4 right-4 z-10 text-foreground/70 hover:text-foreground"
                  >
                    <X className="size-4" />
                  </DialogPrimitive.Close>
                )}
                {item && <PreparingSlide item={item} />}
                <ProgressButton
                  pending
                  duration={MIN_DWELL_MS}
                  className="mt-1 h-12 w-full rounded-md text-sm font-semibold"
                >
                  Do Not Refresh
                </ProgressButton>
                <DialogPrimitive.Description
                  aria-live="polite"
                  className="text-xs text-secondary-foreground"
                >
                  {CAPTION[stage]}
                </DialogPrimitive.Description>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  )
}
