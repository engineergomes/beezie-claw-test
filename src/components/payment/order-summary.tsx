'use client'
import Image from 'next/image'
import { useOrderSummary } from '@/hooks/payment/use-order-summary'
import { usd } from '@/lib/format'
import type { Machine } from '@/types'

export function OrderSummary({ machine }: { machine: Machine }) {
  const { quantity, promo, total, points } = useOrderSummary(machine)

  return (
    <section className="flex flex-col gap-2.5 md:gap-4">
      <h3 className="text-sm font-semibold">Summary</h3>
      <div className="card-gradient flex flex-col gap-4 rounded-lg border border-border-strong p-3 md:gap-5 md:rounded-[10px] md:px-4 md:py-5">
        <div className="flex items-center gap-3">
          <Image
            src={machine.image}
            alt=""
            width={96}
            height={96}
            className="size-10 rounded-sm border border-border object-cover md:size-24 md:rounded-md"
          />
          <div className="flex flex-1 items-center justify-between">
            <div className="flex flex-col gap-1.5">
              <p className="text-sm font-semibold leading-none md:text-base md:leading-6">
                {machine.name}
              </p>
              <p className="text-xs font-medium leading-none text-secondary-foreground">
                <span className="md:hidden">Quantity: {quantity}</span>
                <span className="hidden md:inline">{usd(machine.price)}</span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5 md:hidden">
              <p className="text-sm font-semibold leading-none">{usd(total)}</p>
              <p className="text-xs font-medium leading-none text-primary">+{points} pts</p>
            </div>
            <span className="card-gradient hidden shrink-0 rounded-3xl border border-border px-2.5 py-1.5 text-xs font-medium leading-none whitespace-nowrap text-primary md:inline">
              +{points} pts
            </span>
          </div>
        </div>
        <dl className="hidden flex-col gap-3 text-xs md:flex">
          <div className="flex justify-between text-secondary-foreground">
            <dt>Quantity</dt>
            <dd>{quantity}</dd>
          </div>
          {promo && (
            <div className="flex justify-between text-rarity-uncommon">
              <dt>Promo {promo.code}</dt>
              <dd>-{promo.discount * 100}%</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-dashed border-border pt-3 text-sm">
            <dt className="font-medium">Total</dt>
            <dd className="font-semibold">{usd(total)}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
