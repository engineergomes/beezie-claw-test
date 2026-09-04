'use client'
import { Check, Info, Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { ItemImage } from '@/components/claw/item-card'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useCountdown } from '@/hooks/reveal/use-countdown'
import type { FinishReveal } from '@/hooks/reveal/use-finish-reveal'
import { useRevealSelection } from '@/hooks/reveal/use-reveal-selection'
import { usd } from '@/lib/format'
import { pop, spring, stagger } from '@/lib/motion'
import type { Item } from '@/lib/types'

type Props = { items: Item[]; expiresAt: string; busy: boolean; onFinish: FinishReveal }

export function RevealMulti({ items, expiresAt, busy, onFinish }: Props) {
  const { selected, isSelected, toggle, allSelected, toggleAll, total } = useRevealSelection(items)
  const left = useCountdown(expiresAt)

  return (
    <>
      <motion.ul variants={stagger(0.05)} initial="hidden" animate="show" className="grid flex-1 grid-cols-2 content-start gap-3 overflow-y-auto px-4 pt-14 pb-4 md:grid-cols-4 md:gap-4 md:px-8 md:pt-16">
        {items.map((item, index) => {
          const on = isSelected(item.id)
          return (
            <motion.li key={`${item.id}-${index}`} variants={pop} className={`flex flex-col gap-1 rounded-[10px] border p-1 ${on ? 'border-2 border-white bg-accent' : 'border-border-strong bg-secondary'}`}>
              <div className="relative">
                <ItemImage item={item} sizes="(min-width: 768px) 320px, 45vw" />
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.8 }}
                  transition={spring.snappy}
                  aria-pressed={on}
                  aria-label={on ? `Deselect ${item.name}` : `Select ${item.name}`}
                  onClick={() => toggle(item.id)}
                  className={`absolute top-2 right-2 flex size-6 items-center justify-center bg-accent text-foreground ${on ? 'rounded-[4px]' : 'rounded-full'}`}
                >
                  <motion.span key={String(on)} initial={{ scale: 0.4, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={spring.bouncy} className="flex">
                    {on ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                  </motion.span>
                </motion.button>
              </div>
              <div className="flex flex-1 flex-col gap-4 px-2 py-2.5 md:gap-6">
                <h4 className="line-clamp-2 text-sm font-semibold leading-5">{item.name}</h4>
                <Button className="mt-auto h-10 w-full rounded-md text-sm font-semibold" onClick={() => toggle(item.id)}>
                  Swap for {usd(item.swapValue)}
                </Button>
              </div>
            </motion.li>
          )
        })}
      </motion.ul>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-4 md:flex-nowrap md:gap-4 md:px-8 md:py-5">
        <p className="text-sm font-semibold text-muted-foreground">Expires in: <span className="text-foreground">{left}</span></p>
        <button type="button" className="text-sm font-medium md:ml-auto" onClick={toggleAll}>
          {allSelected ? 'Clear all' : 'Select all'}
        </button>
        <div className="flex w-full items-center gap-2 md:w-auto">
          <Button className="h-11 flex-1 rounded-[10px] text-base font-semibold md:w-72 md:flex-none" disabled={!selected.length || busy} onClick={() => onFinish(items, selected)}>
            Swap{selected.length ? ` ${selected.length} for ${usd(total)}` : ''}
          </Button>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger aria-label="About swapping" className="hidden md:block"><Info className="size-6 text-muted-foreground" /></TooltipTrigger>
              <TooltipContent>Unselected items are kept in your vault.</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </footer>
    </>
  )
}
