'use client'
import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { useStartNow } from '@/hooks/claw/use-start-now'
import { press } from '@/lib/motion'
import type { Machine } from '@/lib/types'
import { QuantityStepper } from './quantity-stepper'

export function MobileActionBar({ machine }: { machine: Machine }) {
  const { restocking, label, openPayment } = useStartNow(machine)
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-border bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
      <QuantityStepper />
      <Button asChild size="lg" className="h-12 flex-1 text-base font-semibold" disabled={restocking} onClick={openPayment}>
        <motion.button {...press}>{label}</motion.button>
      </Button>
    </div>
  )
}
