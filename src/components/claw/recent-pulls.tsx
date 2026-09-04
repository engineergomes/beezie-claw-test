'use client'
import Image from 'next/image'
import { motion } from 'motion/react'
import { useRecentPulls } from '@/hooks/queries/use-recent-pulls'
import { usd } from '@/lib/format'
import { inView, riseIn, stagger } from '@/lib/motion'
import { GalleryCard } from './gallery-card'

export function RecentPulls() {
  const { data: pulls = [] } = useRecentPulls()
  return (
    <GalleryCard title="Recent Pulls">
      {/* New pulls mount later and inherit hidden→show from the list, so they spring up into place
          while `layout` slides the rest down. */}
      <motion.ul variants={stagger()} initial="hidden" whileInView="show" viewport={inView} className="flex flex-col gap-2.5">
        {pulls.map((pull) => (
          <motion.li key={pull.id} variants={riseIn} layout className="flex items-center gap-1 rounded-[10px] border border-border bg-secondary p-2 md:gap-2 md:p-2.5">
            <div className="relative h-16 w-[42px] shrink-0 overflow-hidden rounded-[6px] bg-white md:h-21 md:w-[54px]">
              <Image src={pull.item.image} alt="" fill sizes="54px" className="object-cover" />
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-between px-1 md:items-start md:px-2">
              <div className="flex min-w-0 flex-col gap-2">
                <p className="line-clamp-2 text-xs font-medium leading-[1.2] md:text-base md:font-semibold md:leading-6">{pull.item.name}</p>
                <p className="text-xs leading-none text-secondary-foreground md:text-sm">{pull.user}</p>
              </div>
              <p className="shrink-0 pl-2 text-sm font-semibold md:text-lg">{usd(pull.price)}</p>
            </div>
          </motion.li>
        ))}
      </motion.ul>
    </GalleryCard>
  )
}
