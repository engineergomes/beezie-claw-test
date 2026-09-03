'use client'
import { Check, Info, Plus } from 'lucide-react'
import { ItemCard } from '@/components/claw/item-card'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { usd } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Item } from '@/lib/types'
import { useCountdown } from './use-countdown'

type Props = { items: Item[]; expiresAt: string; busy: boolean; onFinish: (items: Item[], swapIds?: string[]) => void }

export function RevealMulti({ items, expiresAt, busy, onFinish }: Props) {
  const selected = useClawStore((s) => s.selected)
  const toggle = useClawStore((s) => s.toggleSelect)
  const selectAll = useClawStore((s) => s.selectAll)
  const clear = useClawStore((s) => s.clearSelection)
  const left = useCountdown(expiresAt)
  const allSelected = selected.length === items.length
  const total = items.filter((i) => selected.includes(i.id)).reduce((s, i) => s + i.swapValue, 0)

  return (
    <>
      <ul className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-4 pt-14 md:grid-cols-4 md:gap-5 md:p-8 md:pt-14">
        {items.map((item, i) => {
          const on = selected.includes(item.id)
          return (
            <li key={`${item.id}-${i}`} className="relative">
              <ItemCard item={item}>
                <Button variant={on ? 'secondary' : 'default'} className="mt-auto h-10 w-full font-semibold" onClick={() => toggle(item.id)}>
                  {on ? 'Selected' : `Swap for ${usd(item.swapValue)}`}
                </Button>
              </ItemCard>
              <button
                type="button"
                aria-pressed={on}
                aria-label={on ? `Deselect ${item.name}` : `Select ${item.name}`}
                onClick={() => toggle(item.id)}
                className={`absolute top-4 right-4 flex size-7 items-center justify-center rounded-full border ${on ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong bg-background text-foreground'}`}
              >
                {on ? <Check className="size-4" /> : <Plus className="size-4" />}
              </button>
            </li>
          )
        })}
      </ul>
      <footer className="flex flex-col gap-3 border-t border-border bg-background p-4 md:flex-row md:items-center md:justify-between md:px-8">
        <p className="text-sm text-muted-foreground">Expires in: <span className="font-semibold text-foreground">{left}</span></p>
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => (allSelected ? clear() : selectAll(items.map((i) => i.id)))}>
            {allSelected ? 'Clear all' : 'Select all'}
          </Button>
          <Button size="lg" className="h-11 flex-1 font-semibold md:w-72" disabled={!selected.length || busy} onClick={() => onFinish(items, selected)}>
            Swap{selected.length ? ` ${selected.length} for ${usd(total)}` : ''}
          </Button>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger aria-label="About swapping"><Info className="size-5 text-muted-foreground" /></TooltipTrigger>
              <TooltipContent>Unselected items are kept in your vault.</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </footer>
    </>
  )
}
