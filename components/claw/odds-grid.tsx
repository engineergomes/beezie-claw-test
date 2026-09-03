import { Info } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { pct, usd } from '@/lib/format'
import type { Odds, Rarity } from '@/lib/types'

const LABEL: Record<Rarity, string> = { 'ultra-rare': 'Ultra-Rare', rare: 'Rare', uncommon: 'Uncommon', common: 'Common', base: 'Base' }
const COLOR: Record<Rarity, string> = {
  'ultra-rare': 'text-rarity-ultra-rare border-rarity-ultra-rare/40 bg-rarity-ultra-rare/10',
  rare: 'text-rarity-rare border-rarity-rare/40 bg-rarity-rare/10',
  uncommon: 'text-rarity-uncommon border-rarity-uncommon/40 bg-rarity-uncommon/10',
  common: 'text-rarity-common border-rarity-common/40 bg-rarity-common/10',
  base: 'text-foreground border-border bg-secondary',
}

export function OddsGrid({ odds, avgValue }: { odds: Odds[]; avgValue: number }) {
  return (
    <section>
      <div className="flex items-start justify-between">
        <div>
          <h3 className="flex items-center gap-1.5 text-base font-semibold">
            Odds
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger aria-label="About odds"><Info className="size-3.5 text-muted-foreground" /></TooltipTrigger>
                <TooltipContent>Live odds per pull, by prize value tier.</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </h3>
          <p className="text-xs text-muted-foreground">Updates every few seconds.</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Average Value:</p>
          <p className="text-base font-semibold text-rarity-uncommon">{usd(avgValue)}</p>
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {odds.map((o) => (
          <li key={o.rarity} className={`min-w-[140px] flex-1 rounded-md border px-3 py-2 ${COLOR[o.rarity]}`}>
            <div className="flex justify-between text-xs font-semibold"><span>{LABEL[o.rarity]}</span><span>{pct(o.pct)}</span></div>
            <p className="mt-1 text-[11px] text-muted-foreground">{o.range}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
