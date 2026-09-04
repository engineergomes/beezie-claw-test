'use client'
import Image from 'next/image'
import { motion } from 'motion/react'
import { useRecentPulls } from '@/hooks/queries/use-recent-pulls'
import { usd } from '@/lib/format'
import { fadeUp, stagger } from '@/lib/motion'

export function RecentPulls() {
  const { data: pulls = [] } = useRecentPulls()
  return (
    <motion.section variants={fadeUp} className="flex flex-col gap-4 rounded-[14px] border border-border bg-card p-4 md:gap-6 md:rounded-[20px] md:px-5 md:py-8">
      <h2 className="text-center text-lg font-semibold md:text-2xl">Recent Pulls</h2>
      <motion.ul variants={stagger()} className="flex flex-col gap-2.5">
        {pulls.map((pull) => (
          <motion.li key={pull.id} variants={fadeUp} layout className="flex items-center gap-1 rounded-[10px] border border-border bg-secondary p-2 md:gap-2 md:p-2.5">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-sm bg-white md:size-21">
              <Image src={pull.item.image} alt="" fill sizes="84px" className="object-contain p-1" />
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
    </motion.section>
  )
}
