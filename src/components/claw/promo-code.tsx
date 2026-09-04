'use client'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { usePromoCode } from '@/hooks/claw/use-promo-code'

export function PromoCode() {
  const { open, toggleOpen, code, setCode, promo, invalid, canSubmit, submit } = usePromoCode()
  return (
    <section className="flex flex-col gap-2.5">
      <button type="button" className="flex items-center gap-1 text-xs font-medium md:hidden" onClick={toggleOpen} aria-expanded={open}>
        Apply promo code <ChevronDown className={`size-3 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      <p className="hidden text-xs font-medium leading-none md:block">Apply promo code</p>
      {/* CSS grid-rows collapse: no JS, animates height on mobile; always open on desktop. */}
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out md:grid-rows-[1fr] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <form className="flex min-h-0 gap-2 overflow-hidden" onSubmit={submit}>
          <Input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Enter Code"
            aria-label="Promo code"
            aria-invalid={invalid || undefined}
            className="h-9 rounded-md border-[#232323] bg-[#232323] px-3 text-xs font-medium md:text-xs dark:bg-[#232323]"
          />
          <Button type="submit" variant="secondary" className="h-9 rounded-md bg-[#232323] px-6 text-xs font-medium text-[#7c7c7c]" disabled={!canSubmit}>Apply</Button>
        </form>
      </div>
      {promo && <p className="text-xs text-rarity-uncommon">{promo.code} applied — {promo.discount * 100}% off</p>}
      {invalid && <p className="text-xs text-destructive">Invalid code</p>}
    </section>
  )
}
