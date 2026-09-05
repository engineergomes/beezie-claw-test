'use client'
import { usePaymentMethod } from '@/hooks/payment/use-payment-method'
import type { Machine } from '@/types'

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
