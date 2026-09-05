'use client'
import { CircleHelp } from 'lucide-react'
import { Popover } from 'radix-ui'
import { usd } from '@/lib/format'
import { OddCard } from './odd-card'
import type { Odds } from '@/types'

export function OddsGrid({ odds, avgValue }: { odds: Odds[]; avgValue: number }) {
  return (
    <section className="flex flex-col gap-4 md:gap-2.5">
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1.5">
          <h3 className="flex items-center gap-1 text-base font-semibold leading-none">
            Odds
            {/* Popover, not tooltip: tooltips never open on touch. Padding + negative margin = 44px tap target without moving the heading. */}
            <Popover.Root>
              <Popover.Trigger aria-label="About odds" className="-m-[15px] p-[15px]">
                <CircleHelp className="size-3.5" />
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  sideOffset={4}
                  className="z-50 max-w-xs rounded-md bg-foreground px-3 py-1.5 text-xs text-background outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
                >
                  Live odds per pull, by prize value tier.
                  <Popover.Arrow className="fill-foreground" />
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </h3>
          <p className="text-xs font-medium leading-none text-secondary-foreground">
            Updates every few seconds.
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <p className="text-xs font-medium leading-none text-secondary-foreground md:text-sm">
            Average Value:
          </p>
          <p className="text-base font-semibold leading-none text-[#34d399] md:text-lg">
            {usd(avgValue)}
          </p>
        </div>
      </div>
      <ul className="grid grid-cols-3 gap-1 md:gap-2">
        {odds.map((odd) => (
          <OddCard key={odd.rarity} odd={odd} />
        ))}
      </ul>
    </section>
  )
}
