'use client'
import Image from 'next/image'
import { motion, useInView, type Variants } from 'motion/react'
import { useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { recentPullsOptions } from '@/services/pulls'
import { rarityGlow, usd } from '@/lib/format'
import { inView, press, riseIn, spring, stagger } from '@/lib/motion'

// Rows that arrive after the first load (your pull, a live one) enter one after another: `custom` is the
// row's index among the newcomers, so the first rises at once and each next one 200ms later.
const ROW_STAGGER = 0.2
const row: Variants = {
  hidden: riseIn.hidden,
  show: (fresh: number) => ({
    opacity: 1,
    y: 0,
    transition: { ...spring.bouncy, delay: fresh * ROW_STAGGER },
  }),
}

// Rows are ~600px wide, so 2% would be 6px a side; 1% keeps the lift subtle and inside the list padding.
const rowPress = { ...press, whileHover: { scale: 1.01 } }

import { GalleryCard } from './gallery-card'

export function RecentPulls() {
  const { data } = useQuery(recentPullsOptions)
  const pulls = data ?? []
  const ref = useRef<HTMLUListElement>(null)
  const isInView = useInView(ref, inView)
  // Keep only the current batch and its newcomer order; the first non-empty batch has no newcomers.
  const [snapshot, setSnapshot] = useState({ data, arrivals: [] as string[] })

  if (snapshot.data !== data) {
    const shown = new Set(snapshot.data?.map((pull) => pull.id))
    const newcomers = pulls.filter((pull) => !shown.has(pull.id))
    const arrivals = shown.size ? newcomers.map((pull) => pull.id) : []

    setSnapshot({ data, arrivals })
  }

  return (
    <GalleryCard title="Recent Pulls">
      {/* `animate` (not whileInView) so pulls that mount after the list has been seen still inherit
          "show": whileInView only pushes its state to children that exist when the observer fires,
          leaving later ones stuck at `hidden`. `layout` slides the rest down as new ones spring in. */}
      <motion.ul
        ref={ref}
        variants={stagger()}
        initial="hidden"
        animate={isInView ? 'show' : 'hidden'}
        className="flex flex-col gap-3 p-3"
      >
        {pulls.map((pull) => (
          <motion.li
            key={pull.id}
            variants={row}
            custom={Math.max(0, snapshot.arrivals.indexOf(pull.id))}
            layout
            {...rowPress}
            className="rarity-glow flex items-center gap-1 rounded-[10px] border border-border bg-secondary p-2 md:gap-2 md:p-2.5"
            style={{ '--glow': rarityGlow(pull.item.rarity) } as React.CSSProperties}
          >
            <div className="relative h-16 w-[42px] shrink-0 overflow-hidden rounded-[6px] bg-white md:h-21 md:w-[54px]">
              <Image src={pull.item.image} alt="" fill sizes="54px" className="object-cover" />
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-between px-1 md:items-start md:px-2">
              <div className="flex min-w-0 flex-col gap-2">
                <p className="line-clamp-2 text-xs font-medium leading-[1.2] md:text-base md:font-semibold md:leading-6">
                  {pull.item.name}
                </p>
                <p className="text-xs leading-none text-secondary-foreground md:text-sm">
                  {pull.user}
                </p>
              </div>
              <p className="shrink-0 pl-2 text-sm font-semibold md:text-lg">{usd(pull.item.fmv)}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </GalleryCard>
  )
}
