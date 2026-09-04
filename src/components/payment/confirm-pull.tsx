'use client'
import { Button } from '@/components/ui/button'
import { useConfirmPull } from '@/hooks/payment/use-confirm-pull'
import { usePaymentMethod } from '@/hooks/payment/use-payment-method'
import type { Machine } from '@/lib/types'

export function ConfirmPull({ machine }: { machine: Machine }) {
  const { insufficient } = usePaymentMethod(machine)
  const { pending, confirm } = useConfirmPull(machine)
  return (
    <>
      {insufficient && <p className="text-center text-xs text-destructive">Insufficient balance for this method.</p>}
      <Button className="h-12 w-full rounded-md text-sm font-semibold md:mx-auto md:h-10 md:w-[362px]" disabled={pending || insufficient} onClick={confirm}>
        {pending ? 'Processing…' : 'Confirm'}
      </Button>
    </>
  )
}
