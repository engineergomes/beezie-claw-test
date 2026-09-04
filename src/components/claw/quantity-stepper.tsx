'use client'
import { Minus, Plus } from 'lucide-react'
import { useQuantity } from '@/hooks/claw/use-quantity'

const stepButton = 'flex size-8 items-center justify-center rounded-md text-foreground disabled:opacity-40'

export function QuantityStepper() {
  const { qty, canDecrease, canIncrease, decrease, increase } = useQuantity()
  return (
    <div className="flex h-12 items-center gap-2 rounded-[10px] border border-border bg-secondary px-2 md:gap-3 md:px-3">
      <button type="button" aria-label="Decrease quantity" className={stepButton} disabled={!canDecrease} onClick={decrease}><Minus className="size-5" /></button>
      <output aria-live="polite" className="w-6 text-center text-base font-semibold">{qty}</output>
      <button type="button" aria-label="Increase quantity" className={stepButton} disabled={!canIncrease} onClick={increase}><Plus className="size-5" /></button>
    </div>
  )
}
