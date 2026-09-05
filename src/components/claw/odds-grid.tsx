'use client'
import { CircleHelp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { pct, usd } from '@/lib/format'
import type { Odds, Rarity } from '@/lib/types'

const LABEL: Record<Rarity, string> = {
  'ultra-rare': 'Ultra-Rare',
  rare: 'Rare',
  uncommon: 'Uncommon',
  common: 'Common',
  base: 'Base',
}
const TEXT: Record<Rarity, string> = {
  'ultra-rare': 'text-rarity-ultra-rare',
  rare: 'text-rarity-rare',
  uncommon: 'text-rarity-uncommon',
  common: 'text-rarity-common',
  base: 'text-foreground',
}

/** Shake + soft glow whenever this card's percentage changes (not on first render). */
function OddCard({ odd }: { odd: Odds }) {
  const prev = useRef(odd.pct)
  const [bump, setBump] = useState(false)
  useEffect(() => {
    if (prev.current !== odd.pct) setBump(true)
    prev.current = odd.pct
  }, [odd.pct])
  return (
    <li
      onAnimationEnd={() => setBump(false)}
      className={`flex flex-col gap-2 rounded-sm border-l px-1.5 py-2 md:gap-1.5 md:px-2 md:py-3 ${TEXT[odd.rarity]} ${bump ? 'odd-bump' : ''}`}
      style={{
        borderLeftColor: `var(--rarity-${odd.rarity})`,
        backgroundImage: `linear-gradient(90deg, color-mix(in srgb, var(--rarity-${odd.rarity}) 7%, transparent), transparent), linear-gradient(#2a2a2a, #2a2a2a)`,
      }}
    >
      <div className="flex justify-between text-[10px] font-medium leading-none md:font-semibold">
        <span>{LABEL[odd.rarity]}</span>
        <span>{pct(odd.pct)}</span>
      </div>
      <p className="text-[8px] font-medium leading-none text-secondary-foreground md:text-[10px]">{odd.range}</p>
    </li>
  )
}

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
          <p className="text-xs font-medium leading-none text-secondary-foreground">Updates every few seconds.</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <p className="text-xs font-medium leading-none text-secondary-foreground md:text-sm">Average Value:</p>
          <p className="text-base font-semibold leading-none text-[#34d399] md:text-lg">{usd(avgValue)}</p>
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
