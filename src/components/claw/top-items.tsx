'use client'
import { motion } from 'motion/react'
import { useTopItems } from '@/hooks/queries/use-top-items'
import { inView, pop, press, stagger } from '@/lib/motion'
import { GalleryCard } from './gallery-card'
import { ItemCard } from './item-card'

export function TopItems() {
  const { data: items = [] } = useTopItems()
  return (
    <GalleryCard title="Top Items">
      <motion.ul variants={stagger()} initial="hidden" whileInView="show" viewport={inView} className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
        {items.map((it) => (
          <motion.li key={it.id} variants={pop} {...press}>
            <ItemCard item={it} />
          </motion.li>
        ))}
      </motion.ul>
    </GalleryCard>
  )
}
