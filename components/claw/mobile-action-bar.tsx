'use client'
import { Button } from '@/components/ui/button'
import { useClawStore } from '@/lib/store'
import type { Machine } from '@/lib/types'
import { QuantityStepper } from './quantity-stepper'

export function MobileActionBar({ machine }: { machine: Machine }) {
  const openPayment = useClawStore((s) => s.openPayment)
  const restocking = machine.status === 'restocking'
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-border bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
      <QuantityStepper />
      <Button size="lg" className="h-12 flex-1 text-base font-semibold" disabled={restocking} onClick={openPayment}>
        {restocking ? 'Restocking soon' : 'Start Now'}
      </Button>
    </div>
  )
}
