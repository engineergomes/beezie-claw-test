'use client'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { usePaymentMethod } from '@/hooks/payment/use-payment-method'
import type { Machine, PaymentMethod } from '@/types'

/** Mobile only: wallet radio, shown under the Wallet tab. */
export function WalletPicker({ machine }: { machine: Machine }) {
  const { tab, method, setMethod, wallets } = usePaymentMethod(machine)

  if (tab !== 'wallet') return null

  return (
    <section className="flex flex-col gap-2.5 md:hidden">
      <h3 className="text-sm font-medium">Choose Wallet</h3>
      <RadioGroup
        value={method}
        onValueChange={(value) => setMethod(value as PaymentMethod)}
        className="grid grid-cols-2 gap-3"
      >
        {wallets.map((option) => (
          <label
            key={option.value}
            className={`flex h-16 items-center gap-2 rounded-lg border p-3 ${option.disabled ? 'cursor-not-allowed border-border opacity-40' : method === option.value ? 'cursor-pointer border-primary' : 'cursor-pointer border-border opacity-75'}`}
          >
            <RadioGroupItem
              value={option.value}
              aria-label={option.label}
              disabled={option.disabled}
            />
            <span className="flex flex-col gap-1 text-sm font-medium">
              <span className={method === option.value ? '' : 'text-secondary-foreground'}>
                {option.label}
              </span>
              <span>{option.amount}</span>
            </span>
          </label>
        ))}
      </RadioGroup>
    </section>
  )
}
