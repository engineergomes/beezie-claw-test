'use client'
import Image from 'next/image'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { postPull, walletOptions } from '@/lib/api'
import { computeTotal, usd } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Machine, PaymentMethod, Wallet } from '@/lib/types'

export function PaymentModal({ machine }: { machine: Machine }) {
  const qc = useQueryClient()
  const { data: wallet } = useQuery(walletOptions)
  const flow = useClawStore((s) => s.flow)
  const qty = useClawStore((s) => s.qty)
  const promo = useClawStore((s) => s.promo)
  const method = useClawStore((s) => s.paymentMethod)
  const setMethod = useClawStore((s) => s.setPaymentMethod)
  const closePayment = useClawStore((s) => s.closePayment)
  const startVideo = useClawStore((s) => s.startVideo)

  const total = computeTotal(machine.price, qty, promo?.discount ?? 0)
  const balance = method === 'beezie' ? wallet?.beezie : method === 'external' ? wallet?.external : undefined
  const insufficient = balance !== undefined && balance < total

  const pull = useMutation({
    mutationFn: postPull,
    onSuccess: (result) => {
      if (method !== 'card') {
        const m = method
        qc.setQueryData<Wallet>(walletOptions.queryKey, (w) => w && { ...w, [m]: w[m] - total })
      }
      startVideo(result)
    },
    onError: () => toast.error('Payment failed', { description: 'Please try again.' }),
  })

  const options: { value: PaymentMethod; label: string; right?: string; hint?: string }[] = [
    { value: 'beezie', label: 'Beezie wallet', right: wallet ? usd(wallet.beezie) : '' },
    { value: 'external', label: 'External wallet', right: wallet ? usd(wallet.external) : '' },
    { value: 'card', label: 'Credit / Debit', hint: 'Processing fees may apply' },
  ]

  return (
    <Dialog open={flow === 'payment'} onOpenChange={(o) => !o && closePayment()}>
      <DialogContent className="max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:max-w-none! max-md:translate-x-0 max-md:translate-y-0 max-md:rounded-b-none md:max-w-3xl">
        <DialogHeader><DialogTitle className="text-xl">Review &amp; pay</DialogTitle></DialogHeader>
        <div className="grid gap-6 md:grid-cols-2">
          <section>
            <h3 className="mb-3 text-sm font-semibold">Pay with</h3>
            <RadioGroup value={method} onValueChange={(v) => setMethod(v as PaymentMethod)} className="gap-3">
              {options.map((o) => (
                <label key={o.value} className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-4 has-data-[state=checked]:border-primary has-data-[state=checked]:ring-1 has-data-[state=checked]:ring-primary">
                  <RadioGroupItem value={o.value} aria-label={o.label} />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{o.label}</span>
                    {o.hint && <span className="block text-xs italic text-muted-foreground">{o.hint}</span>}
                  </span>
                  {o.right && <span className="text-sm font-semibold">{o.right}</span>}
                </label>
              ))}
            </RadioGroup>
          </section>
          <section>
            <h3 className="mb-3 text-sm font-semibold">Summary</h3>
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center gap-4">
                <Image src={machine.image} alt="" width={96} height={96} className="size-24 rounded-md object-cover" />
                <div className="flex-1">
                  <p className="text-lg font-semibold">{machine.name}</p>
                  <p className="text-sm text-muted-foreground">{usd(machine.price)}</p>
                </div>
                <span className="rounded-full border border-border px-2 py-1 text-xs font-medium text-primary">+{machine.points * qty} pts</span>
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground"><dt>Quantity</dt><dd>{qty}</dd></div>
                {promo && <div className="flex justify-between text-rarity-uncommon"><dt>Promo {promo.code}</dt><dd>-{promo.discount * 100}%</dd></div>}
                <div className="flex justify-between border-t border-dashed border-border pt-2 text-base font-semibold"><dt>Total</dt><dd>{usd(total)}</dd></div>
              </dl>
            </div>
          </section>
        </div>
        {insufficient && <p className="text-center text-xs text-destructive">Insufficient balance for this method.</p>}
        <Button
          size="lg" className="mx-auto h-11 w-full font-semibold md:w-1/2"
          disabled={pull.isPending || insufficient}
          onClick={() => pull.mutate({ machineId: machine.id, qty, paymentMethod: method })}
        >
          {pull.isPending ? 'Processing…' : 'Confirm'}
        </Button>
      </DialogContent>
    </Dialog>
  )
}
