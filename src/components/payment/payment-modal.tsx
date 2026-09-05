'use client'
import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { SheetHandle } from '@/components/ui/sheet-handle'
import { useDragToDismiss } from '@/hooks/use-drag-to-dismiss'
import { useIsPhone } from '@/hooks/use-is-phone'
import { slideUp, spring } from '@/lib/motion'
import { useClawStore } from '@/lib/store'
import type { Machine } from '@/types'
import { ConfirmPull } from './confirm-pull'
import { OrderSummary } from './order-summary'
import { PaymentMethodPicker } from './payment-method-picker'
import { PaymentTabs } from './payment-tabs'
import { WalletPicker } from './wallet-picker'

export function PaymentModal({ machine }: { machine: Machine }) {
  const isOpen = useClawStore((state) => state.flow === 'payment')
  const close = useClawStore((state) => state.closePayment)
  const drag = useDragToDismiss(close)
  const isPhone = useIsPhone()

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(next) => !next && close()}>
      <AnimatePresence>
        {isOpen && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/10 backdrop-blur-xs"
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content asChild forceMount>
              <motion.div
                {...(isPhone
                  ? slideUp
                  : {
                      initial: { opacity: 0, y: 40, scale: 0.97 },
                      animate: { opacity: 1, y: 0, scale: 1 },
                      exit: { opacity: 0, y: 24, scale: 0.98, transition: { duration: 0.15 } },
                      transition: spring.bouncy,
                    })}
                {...drag.sheet}
                className="fixed z-50 flex max-h-dvh w-full flex-col rounded-[14px] border border-border-strong bg-card text-sm outline-none max-md:inset-x-0 max-md:bottom-0 max-md:rounded-b-none md:top-1/2 md:left-1/2 md:max-w-[800px] md:-translate-x-1/2 md:-translate-y-1/2 md:max-h-[calc(100dvh-2rem)]"
              >
                <SheetHandle {...drag.handle} />
                {/* Scroll lives here, not on the sheet: Motion sets touch-action on the dragged element. */}
                <div className="flex min-h-0 flex-col gap-6 overflow-y-auto p-6 max-md:pt-0 md:gap-8">
                  <div className="flex items-center justify-between">
                    <DialogPrimitive.Title className="text-lg font-semibold leading-none">
                      Review &amp; pay
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Close
                      aria-label="Close"
                      className="text-foreground/70 hover:text-foreground"
                    >
                      <X className="size-5" />
                    </DialogPrimitive.Close>
                  </div>
                  <PaymentTabs machine={machine} />
                  <div className="flex flex-col gap-6 md:grid md:grid-cols-2 md:gap-7">
                    <PaymentMethodPicker machine={machine} />
                    <OrderSummary machine={machine} />
                    <WalletPicker machine={machine} />
                  </div>
                  <ConfirmPull machine={machine} />
                </div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  )
}
