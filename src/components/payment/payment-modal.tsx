'use client'
import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import {
  Dialog,
  DialogClose,
  DialogHeader,
  DialogPortal,
  DialogTitle,
} from '@/components/ui/dialog'
import { spring } from '@/lib/motion'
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

  return (
    <Dialog open={isOpen} onOpenChange={(next) => !next && close()}>
      <AnimatePresence>
        {isOpen && (
          <DialogPortal forceMount>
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
                initial={{ opacity: 0, y: 40, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 24, scale: 0.98, transition: { duration: 0.15 } }}
                transition={spring.bouncy}
                className="fixed z-50 flex w-full flex-col gap-6 rounded-[14px] border border-border-strong bg-card p-6 text-sm outline-none max-md:inset-x-0 max-md:bottom-0 max-md:rounded-b-none md:top-1/2 md:left-1/2 md:max-w-[800px] md:-translate-x-1/2 md:-translate-y-1/2 md:gap-8"
              >
                <DialogHeader className="flex-row items-center justify-between">
                  <DialogTitle className="text-lg font-semibold leading-none">
                    Review &amp; pay
                  </DialogTitle>
                  <DialogClose
                    aria-label="Close"
                    className="text-foreground/70 hover:text-foreground"
                  >
                    <X className="size-5" />
                  </DialogClose>
                </DialogHeader>
                <PaymentTabs machine={machine} />
                <div className="flex flex-col gap-6 md:grid md:grid-cols-2 md:gap-7">
                  <PaymentMethodPicker machine={machine} />
                  <OrderSummary machine={machine} />
                  <WalletPicker machine={machine} />
                </div>
                <ConfirmPull machine={machine} />
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPortal>
        )}
      </AnimatePresence>
    </Dialog>
  )
}
