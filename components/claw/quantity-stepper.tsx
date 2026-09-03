'use client'
import { Minus, Plus } from 'lucide-react'
import { MAX_QTY, useClawStore } from '@/lib/store'

export function QuantityStepper({ className = '' }: { className?: string }) {
  const qty = useClawStore((s) => s.qty)
  const setQty = useClawStore((s) => s.setQty)
  const btn = 'flex size-10 items-center justify-center rounded-md text-foreground disabled:opacity-40'
  return (
    <div className={`flex h-12 items-center rounded-lg border border-border bg-card px-1 ${className}`}>
      <button type="button" aria-label="Decrease quantity" className={btn} disabled={qty <= 1} onClick={() => setQty(qty - 1)}><Minus className="size-4" /></button>
      <output aria-live="polite" className="w-8 text-center text-sm font-semibold">{qty}</output>
      <button type="button" aria-label="Increase quantity" className={btn} disabled={qty >= MAX_QTY} onClick={() => setQty(qty + 1)}><Plus className="size-4" /></button>
    </div>
  )
}
