'use client'
import { motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { useStartNow } from '@/hooks/claw/use-start-now'
import { press } from '@/lib/motion'
import type { Machine } from '@/lib/types'
import { QuantityStepper } from './quantity-stepper'

export function MobileActionBar({ machine }: { machine: Machine }) {
  const { isRestocking, label, openPayment } = useStartNow(machine)
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-3 rounded-t-[10px] bg-card/80 px-4 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] backdrop-blur-[4px] md:hidden">
      <QuantityStepper />
      <Button
        asChild
        size="lg"
        className="h-12 flex-1 text-base font-semibold"
        disabled={isRestocking}
        onClick={openPayment}
      >
        <motion.button {...press}>{label}</motion.button>
      </Button>
    </div>
  )
}
