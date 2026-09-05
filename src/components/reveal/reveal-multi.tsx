'use client'
import { Check, Info, Plus } from 'lucide-react'
import { motion, type Variants } from 'motion/react'
import Image from 'next/image'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CountUp } from '@/components/ui/count-up'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { useCountdown } from '@/hooks/reveal/use-countdown'
import type { FinishReveal } from '@/hooks/reveal/use-finish-reveal'
import { useRevealSelection } from '@/hooks/reveal/use-reveal-selection'
import { useScrolling } from '@/hooks/use-scrolling'
import { RARITY_LABEL, rarityColor, rarityGlow, topRarity, usd } from '@/lib/format'
import { spring, stagger } from '@/lib/motion'
import type { Item } from '@/types'
import { Confetti } from './confetti'

type Props = { items: Item[]; expiresAt: string; isBusy: boolean; onFinish: FinishReveal }

const DEAL_STAGGER = 0.14
// Cards are dealt onto the table: rise from below with a slight tilt and a loose spring.
const deal: Variants = {
  hidden: { opacity: 0, y: 40, rotate: -3, scale: 0.9 },
  show: {
    opacity: 1,
    y: 0,
    rotate: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 220, damping: 18 },
  },
}

export function RevealMulti({ items, expiresAt, isBusy, onFinish }: Props) {
  const { selected, isSelected, toggle, isAllSelected, toggleAll, total } =
    useRevealSelection(items)
  const left = useCountdown(expiresAt)
  const [isDealt, setIsDealt] = useState(false)
  const scrollProps = useScrolling()

  return (
    <>
      {isDealt && <Confetti rarity={topRarity(items)} />}
      {/* Figma 1:4074: four cards per row filling the width, square image, rows scroll when they don't fit. */}
      <motion.ul
        variants={stagger(DEAL_STAGGER)}
        initial="hidden"
        animate="show"
        onAnimationComplete={() => setIsDealt(true)}
        {...scrollProps}
        style={{ '--cols-md': Math.min(items.length, 4) } as React.CSSProperties}
        className="thin-scroll grid min-h-0 flex-1 grid-cols-2 content-start gap-3 overflow-y-auto px-4 pt-12 pb-4 md:justify-center md:grid-cols-[repeat(var(--cols-md),minmax(0,calc((100%-3rem)/4)))] md:gap-4 md:px-8 md:pt-16"
      >
        {items.map((item, index) => {
          const isChecked = isSelected(item.id)
          const glow = rarityColor(item.rarity)
          const isLit = rarityGlow(item.rarity) !== undefined // base/common stay plain

          return (
            <motion.li
              key={`${item.id}-${index}`}
              variants={deal}
              whileHover={{ y: -4 }}
              className={`relative flex flex-col gap-1 rounded-[10px] border-2 p-1 ${isChecked ? 'bg-accent' : 'bg-secondary'}`}
              // Uncommon and up glow in their rarity colour; selecting adds a border in the rarity colour for every tier.
              style={{
                borderColor: isChecked ? glow : 'var(--border-strong)',
                boxShadow: isLit ? `0 0 20px -4px ${glow}` : undefined,
              }}
            >
              <div className="relative aspect-square overflow-hidden rounded-lg bg-white">
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 340px, 45vw"
                  className="float-y object-contain p-3"
                />
                {/* Same holo as the single reveal, slower and offset per card so they don't sweep in unison. */}
                <span
                  aria-hidden
                  className="holo-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent mix-blend-overlay"
                  style={{
                    animationDelay: `${index * DEAL_STAGGER + 0.3}s`,
                    animationDuration: '7s',
                  }}
                />
                <span
                  className="absolute top-2 left-2 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black"
                  style={{ background: glow }}
                >
                  {RARITY_LABEL[item.rarity]}
                </span>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.8 }}
                  transition={spring.snappy}
                  aria-pressed={isChecked}
                  aria-label={isChecked ? `Deselect ${item.name}` : `Select ${item.name}`}
                  onClick={() => toggle(item.id)}
                  disabled={isBusy}
                  className={`absolute top-2 right-2 flex size-6 items-center justify-center bg-accent text-foreground ${isChecked ? 'rounded-[4px]' : 'rounded-full'}`}
                >
                  <motion.span
                    key={String(isChecked)}
                    initial={{ scale: 0.4, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={spring.bouncy}
                    className="flex"
                  >
                    {isChecked ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                  </motion.span>
                </motion.button>
              </div>
              <div className="flex flex-col gap-3 px-2 py-2.5 md:gap-6">
                <h4 className="line-clamp-2 min-h-10 text-xs font-semibold leading-5 md:text-sm">
                  {item.name}
                </h4>
                <Button
                  className="h-10 w-full rounded-md text-xs font-semibold md:text-sm"
                  aria-label={`${isChecked ? 'Deselect' : 'Select'} ${item.name} for swap`}
                  aria-pressed={isChecked}
                  onClick={() => toggle(item.id)}
                  disabled={isBusy}
                >
                  {isChecked ? 'Deselect' : 'Select'} · {usd(item.swapValue)}
                </Button>
              </div>
            </motion.li>
          )
        })}
      </motion.ul>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-4 md:flex-nowrap md:gap-4 md:px-8 md:py-5">
        <p className="text-sm font-semibold text-muted-foreground">
          Expires in: <span className="text-foreground">{left}</span>
        </p>
        <button
          type="button"
          className="text-sm font-medium md:ml-auto"
          onClick={toggleAll}
          disabled={isBusy}
        >
          {isAllSelected ? 'Clear all' : 'Select all'}
        </button>
        <div className="flex w-full items-center gap-2 md:w-auto">
          <Button
            className="h-11 flex-1 rounded-[10px] text-base font-semibold md:w-72 md:flex-none"
            disabled={!selected.length || isBusy}
            onClick={() => onFinish(selected)}
          >
            Swap
            {selected.length ? (
              <>
                {' '}
                {selected.length} for <CountUp value={total} duration={0.4} />
              </>
            ) : (
              ''
            )}
          </Button>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger aria-label="About swapping" className="hidden md:block">
                <Info className="size-6 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>Unselected items are kept in your vault.</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </footer>
    </>
  )
}
