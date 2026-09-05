'use client'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { usePaymentMethod } from '@/hooks/payment/use-payment-method'
import type { Machine, PaymentMethod } from '@/types'

const OPTION = 'flex min-h-16 cursor-pointer items-center gap-2.5 rounded-[10px] border px-3 py-4'
const ON = 'border-2 border-primary bg-secondary/25'
const OFF = 'border-border-strong opacity-75'
const DISABLED = 'border-border-strong opacity-40 cursor-not-allowed'

/** Mobile only: Wallet / Card tabs. */
export function PaymentTabs({ machine }: { machine: Machine }) {
  const { tab: activeTab, setTab, wallets } = usePaymentMethod(machine)
  const noWallet = wallets.every((wallet) => wallet.disabled) // nothing can cover the total: only card works

  return (
    <div
      className="flex h-12 rounded-lg border border-border bg-card p-1 md:hidden"
      role="tablist"
      aria-label="Payment type"
    >
      {(['wallet', 'card'] as const).map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={activeTab === tab}
          disabled={tab === 'wallet' && noWallet}
          onClick={() => setTab(tab)}
          className={`flex-1 rounded-sm text-sm font-medium disabled:opacity-40 ${activeTab === tab ? 'bg-primary text-black' : 'text-foreground'}`}
        >
          {tab === 'wallet' ? 'Wallet' : 'Credit / Debit'}
        </button>
      ))}
    </div>
  )
}

/** Desktop only: wallets + card radio list. */
export function PaymentMethodPicker({ machine }: { machine: Machine }) {
  const { method, setMethod, wallets } = usePaymentMethod(machine)

  return (
    <section className="hidden flex-col gap-4 md:flex">
      <h3 className="text-sm font-semibold">Pay with</h3>
      <RadioGroup
        value={method}
        onValueChange={(value) => setMethod(value as PaymentMethod)}
        className="gap-2.5"
      >
        {wallets.map((option) => (
          <label
            key={option.value}
            className={`${OPTION} ${option.disabled ? DISABLED : method === option.value ? ON : OFF}`}
          >
            <RadioGroupItem
              value={option.value}
              aria-label={option.label}
              disabled={option.disabled}
            />
            <span className="flex-1 text-sm font-medium">{option.label}</span>
            <span className="text-sm font-semibold">{option.amount}</span>
          </label>
        ))}
        <label className={`${OPTION} ${method === 'card' ? ON : OFF}`}>
          <RadioGroupItem value="card" aria-label="Credit / Debit" />
          <span className="flex flex-col gap-1">
            <span className="text-sm font-medium">Credit / Debit</span>
            <span className="text-xs font-medium italic text-secondary-foreground">
              Processing fees may apply
            </span>
          </span>
        </label>
      </RadioGroup>
    </section>
  )
}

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
