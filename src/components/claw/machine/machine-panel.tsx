'use client'
import { AnimatePresence, motion } from 'motion/react'
import { Button } from '@/components/ui/button'
import { useStartNow } from '@/hooks/claw/use-start-now'
import { usd } from '@/lib/format'
import { fadeUp, press, spring } from '@/lib/motion'
import type { Machine } from '@/types'
import { MachineSwitcher } from './machine-switcher'
import { OddsGrid } from '@/components/claw/odds/odds-grid'
import { PromoCode } from '@/components/claw/promo-code'
import { QuantityStepper } from '@/components/claw/quantity-stepper'

export function MachinePanel({ machine }: { machine: Machine }) {
  const { isRestocking, label, openPayment } = useStartNow(machine)

  return (
    <motion.div
      variants={fadeUp}
      className="card-gradient flex flex-col gap-5 rounded-[14px] border border-border px-4 py-5 md:gap-4 md:rounded-[20px] md:p-5"
    >
      <div className="flex flex-col gap-4 md:gap-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={machine.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16, transition: { duration: 0.12 } }}
            transition={spring.snappy}
            className="flex flex-col gap-4 md:gap-6"
          >
            <div className="flex flex-col gap-1">
              <h1 className="text-xl font-semibold md:text-2xl">{machine.name}</h1>
              <p className="hidden text-sm font-medium text-secondary-foreground md:block">
                {machine.description}
              </p>
            </div>
            <p className="flex items-center gap-2 md:gap-1.5">
              <span className="text-xl font-semibold md:text-2xl">{usd(machine.price)}</span>
              <span className="text-xs font-semibold text-primary md:text-sm">
                +{machine.points} points
              </span>
            </p>
          </motion.div>
        </AnimatePresence>
        <div className="hidden gap-4 md:flex">
          <QuantityStepper />
          <Button
            asChild
            className="h-12 flex-1 rounded-md text-sm font-semibold"
            disabled={isRestocking}
            onClick={openPayment}
          >
            <motion.button {...press}>{label}</motion.button>
          </Button>
        </div>
        <PromoCode key={machine.id} />
      </div>
      <hr className="border-border" />
      <OddsGrid odds={machine.odds} avgValue={machine.avgValue} />
      <hr className="border-border" />
      <MachineSwitcher currentId={machine.id} />
    </motion.div>
  )
}
