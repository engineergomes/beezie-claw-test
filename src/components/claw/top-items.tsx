'use client'
import { motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { topItemsOptions } from '@/services/items'
import { inView, pop, press, stagger } from '@/lib/motion'
import { GalleryCard } from './gallery-card'
import { ItemCard } from '@/components/claw/item/item-card'

export function TopItems() {
  const { data: items = [] } = useQuery(topItemsOptions)
  const ref = useRef<HTMLUListElement>(null)
  const isInView = useInView(ref, inView)

  return (
    <GalleryCard title="Top Items">
      <motion.ul
        ref={ref}
        variants={stagger()}
        initial="hidden"
        animate={isInView ? 'show' : 'hidden'}
        className="grid grid-cols-2 gap-3.5 p-3 md:grid-cols-3"
      >
        {items.map((it) => (
          <motion.li key={it.id} variants={pop} {...press}>
            <ItemCard item={it} />
          </motion.li>
        ))}
      </motion.ul>
    </GalleryCard>
  )
}
