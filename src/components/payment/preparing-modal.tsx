'use client'
import { X } from 'lucide-react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'motion/react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { useEffect, useState } from 'react'
import { CountUp } from '@/components/ui/count-up'
import { ProgressButton } from '@/components/ui/progress-button'
import { MIN_DWELL_MS, useCheckout } from '@/hooks/payment/use-confirm-pull'
import { useTopItems } from '@/hooks/queries/use-top-items'
import { RARITY_LABEL, rarityColor } from '@/lib/format'
import { spring } from '@/lib/motion'
import { useClawStore } from '@/lib/store'
import type { Item, PrepareStage } from '@/types'

const CAPTION: Record<PrepareStage, string> = {
  signing: 'Confirm the transaction in your wallet.',
  confirming: 'Confirming your payment on Solana…',
  fulfilling: 'Payment received. Drawing your pull…',
}
const SLIDE_MS = 3000

/** The white box, glow and chip stay put; only the slab inside swaps, shrinking out while the next grows in. */
function Slide({ item }: { item: Item }) {
  const glow = rarityColor(item.rarity)

  return (
    <div className="relative w-full">
      <span
        key={`glow-${item.id}`}
        aria-hidden
        className="glow-pulse absolute inset-[-12%] -z-10 rounded-full blur-2xl"
        style={{ background: `radial-gradient(closest-side, ${glow}, transparent 70%)` }}
      />
      <div
        className="relative mx-auto aspect-square w-[min(100%,40dvh)] overflow-hidden rounded-md bg-white"
        style={{ perspective: 900 }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.6, rotateY: 12 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}
            transition={spring.bouncy}
            className="absolute inset-0"
          >
            <Image
              src={item.image}
              alt=""
              fill
              sizes="320px"
              className="float-y object-contain p-4"
            />
          </motion.div>
        </AnimatePresence>
        <span
          aria-hidden
          className="holo-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent mix-blend-overlay"
        />
      </div>
      <motion.p
        key={`chip-${item.id}`}
        initial={{ opacity: 0, y: 8, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring.bouncy, delay: 0.2 }}
        className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium"
      >
        <span className="font-semibold" style={{ color: glow }}>
          {RARITY_LABEL[item.rarity]}
        </span>
        <span aria-hidden className="text-muted-foreground">
          ·
        </span>
        <span>
          Approx market value: <CountUp value={item.fmv} />
        </span>
      </motion.p>
    </div>
  )
}

export function PreparingModal() {
  const isOpen = useClawStore((state) => state.flow === 'preparing')
  const stage = useClawStore((state) => state.stage)
  const { cancel } = useCheckout()
  const { data: items = [] } = useTopItems()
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
                {item && <Slide item={item} />}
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
