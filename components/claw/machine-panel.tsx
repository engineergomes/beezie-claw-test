'use client'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { machinesOptions } from '@/lib/api'
import { usd } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Machine } from '@/lib/types'
import { MachineSwitcher } from './machine-switcher'
import { OddsGrid } from './odds-grid'
import { PromoCode } from './promo-code'
import { QuantityStepper } from './quantity-stepper'

export function MachinePanel({ machine }: { machine: Machine }) {
  const { data: machines = [] } = useQuery(machinesOptions)
  const openPayment = useClawStore((s) => s.openPayment)
  const restocking = machine.status === 'restocking'
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-4 md:p-5">
      <div>
        <h1 className="text-2xl font-semibold">{machine.name}</h1>
        <p className="mt-1 hidden text-sm text-secondary-foreground md:block">{machine.description}</p>
      </div>
      <p className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold">{usd(machine.price)}</span>
        <span className="text-sm font-medium text-primary">+{machine.points} points</span>
      </p>
      <div className="hidden gap-3 md:flex">
        <QuantityStepper />
        <Button size="lg" className="h-12 flex-1 text-sm font-semibold" disabled={restocking} onClick={openPayment}>
          {restocking ? 'Restocking soon' : 'Start Now'}
        </Button>
      </div>
      <PromoCode key={machine.id} />
      <hr className="border-border" />
      <OddsGrid odds={machine.odds} avgValue={machine.avgValue} />
      <MachineSwitcher machines={machines} currentId={machine.id} />
    </div>
  )
}
