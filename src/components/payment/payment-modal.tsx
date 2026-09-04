'use client'
import { X } from 'lucide-react'
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useClawStore } from '@/lib/store'
import type { Machine } from '@/lib/types'
import { ConfirmPull } from './confirm-pull'
import { OrderSummary } from './order-summary'
import { PaymentMethodPicker, PaymentTabs, WalletPicker } from './payment-method'

export function PaymentModal({ machine }: { machine: Machine }) {
  const open = useClawStore((state) => state.flow === 'payment')
  const close = useClawStore((state) => state.closePayment)
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && close()}>
      <DialogContent
        showCloseButton={false}
        className="flex flex-col gap-6 rounded-[14px] border border-border-strong bg-card p-6 ring-0 max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:max-w-none! max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-b-none md:max-w-[800px] md:gap-8"
      >
        <DialogHeader className="flex-row items-center justify-between">
          <DialogTitle className="text-lg font-semibold leading-none">Review &amp; pay</DialogTitle>
          <DialogClose aria-label="Close" className="text-foreground/70 hover:text-foreground"><X className="size-5" /></DialogClose>
        </DialogHeader>
        <PaymentTabs machine={machine} />
        <div className="flex flex-col gap-6 md:grid md:grid-cols-2 md:gap-7">
          <PaymentMethodPicker machine={machine} />
          <OrderSummary machine={machine} />
          <WalletPicker machine={machine} />
        </div>
        <ConfirmPull machine={machine} />
      </DialogContent>
    </Dialog>
  )
}
