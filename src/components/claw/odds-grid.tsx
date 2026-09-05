'use client'
import { CircleHelp } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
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
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger aria-label="About odds">
                  <CircleHelp className="size-3.5" />
                </TooltipTrigger>
                <TooltipContent>Live odds per pull, by prize value tier.</TooltipContent>
              </Tooltip>
            </TooltipProvider>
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
