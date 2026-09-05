'use client'
import { motion } from 'motion/react'
import { useScrolling } from '@/hooks/use-scrolling'
import { fadeUp } from '@/lib/motion'

// Fixed height with inner scroll. The scroll box is 6px wider than the card content and pads
// itself back, so the scrollbar sits on the card edge instead of eating the content width.
export function GalleryCard({ title, children }: { title: string; children: React.ReactNode }) {
  const scrollProps = useScrolling()

  return (
    <motion.section
      variants={fadeUp}
      className="flex h-[582px] flex-col gap-4 overflow-hidden rounded-[14px] border border-border bg-card p-4 md:h-[690px] md:gap-6 md:rounded-[20px] md:px-5 md:py-8"
    >
      <h2 className="text-center text-lg font-semibold md:text-2xl">{title}</h2>
      <div
        {...scrollProps}
        className="thin-scroll min-h-0 w-[calc(100%_+_6px)] flex-1 overflow-y-auto pr-1.5"
      >
        {children}
      </div>
    </motion.section>
  )
}
