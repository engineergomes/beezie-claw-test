'use client'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { postPromo } from '@/lib/api'
import { useClawStore } from '@/lib/store'

export function PromoCode() {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const promo = useClawStore((s) => s.promo)
  const setPromo = useClawStore((s) => s.setPromo)
  const apply = useMutation({
    mutationFn: postPromo,
    onSuccess: (r) => setPromo(r.valid ? { code: r.code, discount: r.discount } : null),
    onError: () => toast.error('Could not apply code', { description: 'Please try again.' }),
  })
  const invalid = apply.data && !apply.data.valid

  return (
    <section>
      <button type="button" className="flex items-center gap-1 text-sm font-semibold md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        Apply promo code <ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <p className="hidden text-sm font-semibold md:block">Apply promo code</p>
      <form
        className={`mt-2 gap-2 ${open ? 'flex' : 'hidden md:flex'}`}
        onSubmit={(e) => { e.preventDefault(); apply.mutate(code) }}
      >
        <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter Code" aria-label="Promo code" aria-invalid={invalid || undefined} className="h-10 bg-card" />
        <Button type="submit" variant="secondary" className="h-10" disabled={!code || apply.isPending}>Apply</Button>
      </form>
      {promo && <p className="mt-1 text-xs text-rarity-uncommon">{promo.code} applied — {promo.discount * 100}% off</p>}
      {invalid && <p className="mt-1 text-xs text-destructive">Invalid code</p>}
    </section>
  )
}
