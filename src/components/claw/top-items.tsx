'use client'
import { motion } from 'motion/react'
import { useTopItems } from '@/hooks/queries/use-top-items'
import { fadeUp, pop, press, stagger } from '@/lib/motion'
import { ItemCard } from './item-card'

export function TopItems() {
  const { data: items = [] } = useTopItems()
  return (
    <motion.section variants={fadeUp} className="flex flex-col gap-4 rounded-[14px] border border-border bg-card p-4 md:gap-6 md:rounded-[20px] md:px-5 md:py-8">
      <h2 className="text-center text-lg font-semibold md:text-2xl">Top Items</h2>
      <motion.ul variants={stagger()} className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
        {items.map((it) => (
          <motion.li key={it.id} variants={pop} {...press}>
            <ItemCard item={it} />
          </motion.li>
        ))}
      </motion.ul>
    </motion.section>
  )
}
