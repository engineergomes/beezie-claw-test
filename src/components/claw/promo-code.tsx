'use client'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { usePromoCode } from '@/hooks/claw/use-promo-code'

export function PromoCode() {
  const { isOpen, toggleOpen, code, setCode, promo, isInvalid, canSubmit, submit, cancel } =
    usePromoCode()

  return (
    <section className="flex flex-col gap-2.5">
      <button
        type="button"
        className="flex items-center gap-1 text-xs font-medium md:hidden"
        onClick={toggleOpen}
        aria-expanded={isOpen}
      >
        Apply promo code{' '}
        <ChevronDown
          className={`size-3 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <p className="hidden text-xs font-medium leading-none md:block">Apply promo code</p>
      {/* CSS grid-rows collapse: no JS, animates height on mobile; always open on desktop. */}
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out md:grid-rows-[1fr] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <form className="flex min-h-0 gap-2 overflow-hidden" onSubmit={submit}>
          <Input
            name="promo"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="Enter Code"
            aria-label="Promo code"
            aria-invalid={isInvalid || undefined}
            disabled={!!promo}
            className={`h-9 rounded-md bg-[#232323] px-3 text-xs font-medium uppercase transition-colors focus-visible:ring-0 aria-invalid:ring-0 disabled:opacity-100 disabled:bg-[#232323] md:text-xs dark:bg-[#232323] ${promo ? 'border-rarity-uncommon text-rarity-uncommon' : 'border-[#232323]'} aria-invalid:border-destructive`}
          />
          {promo ? (
            <Button
              key="cancel"
              type="button"
              variant="secondary"
              className="h-9 rounded-md bg-[#232323] px-6 text-xs font-medium text-foreground"
              onClick={cancel}
            >
              Cancel
            </Button>
          ) : (
            <Button
              key="apply"
              type="submit"
              className="h-9 rounded-md px-6 text-xs font-medium disabled:bg-[#232323] disabled:text-[#7c7c7c] disabled:opacity-100"
              disabled={!canSubmit}
            >
              Apply
            </Button>
          )}
        </form>
      </div>
    </section>
  )
}
