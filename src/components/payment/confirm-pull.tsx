'use client'
import { Button } from '@/components/ui/button'
import { useConfirmPull } from '@/hooks/payment/use-confirm-pull'
import { usePaymentMethod } from '@/hooks/payment/use-payment-method'
import type { Machine } from '@/lib/types'

export function ConfirmPull({ machine }: { machine: Machine }) {
  const { isInsufficient } = usePaymentMethod(machine)
  const { isPending, confirm } = useConfirmPull(machine)
  return (
    <Button
      className="h-12 w-full rounded-md text-sm font-semibold md:mx-auto md:h-10 md:w-[362px]"
      disabled={isPending || isInsufficient}
      onClick={confirm}
    >
      Confirm
    </Button>
  )
}
