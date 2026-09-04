'use client'
import { motion } from 'motion/react'
import { ItemImage } from '@/components/claw/item-card'
import { Button } from '@/components/ui/button'
import type { FinishReveal } from '@/hooks/reveal/use-finish-reveal'
import { usd } from '@/lib/format'
import { fadeUp, pop, stagger } from '@/lib/motion'
import type { Item } from '@/lib/types'

type Props = { item: Item; busy: boolean; onFinish: FinishReveal }

export function RevealSingle({ item, busy, onFinish }: Props) {
  return (
    <motion.div variants={stagger(0.1)} initial="hidden" animate="show" className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 pt-14 pb-6 md:flex-row md:gap-8 md:px-12 md:pt-16">
      <motion.div variants={pop} className="w-full shrink-0 overflow-hidden rounded-[14px] md:w-[650px]">
        <ItemImage item={item} sizes="(min-width: 768px) 650px, 100vw" priority />
      </motion.div>
      <motion.div variants={stagger(0.08)} className="flex w-full flex-col gap-6 md:gap-14 md:pt-10">
        <motion.h2 variants={fadeUp} className="text-xl font-semibold leading-[1.4] md:text-4xl">{item.name}</motion.h2>
        <motion.div variants={fadeUp} className="flex flex-col gap-2.5">
          <p className="text-sm font-medium text-secondary-foreground md:text-base">Swap Value</p>
          <p className="text-4xl font-semibold leading-none text-primary md:text-6xl">{usd(item.swapValue)}</p>
        </motion.div>
        <motion.div variants={fadeUp} className="flex flex-col gap-3">
          <Button className="h-12 rounded-md text-sm font-semibold" disabled={busy} onClick={() => onFinish([item], [item.id])}>Swap Now</Button>
          <Button variant="secondary" className="h-12 rounded-md border border-border text-sm font-medium" disabled={busy} onClick={() => onFinish([item])}>Keep Item</Button>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
