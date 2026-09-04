'use client'
import Image from 'next/image'
import { AnimatePresence, motion } from 'motion/react'
import { fadeUp, spring } from '@/lib/motion'
import type { Machine } from '@/lib/types'

export function MachineHero({ machine }: { machine: Machine }) {
  return (
    <motion.div variants={fadeUp} className="relative aspect-square overflow-hidden rounded-[15px] bg-[#d9d4cd] md:aspect-auto md:h-full md:rounded-[20px]">
      <AnimatePresence initial={false}>
        <motion.div
          key={machine.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={spring.soft}
          className="absolute inset-0"
        >
          {machine.video ? (
            <video src={machine.video} poster={machine.image} autoPlay muted loop playsInline aria-label={machine.name} className="size-full object-cover" />
          ) : (
            <Image src={machine.image} alt={machine.name} fill sizes="(min-width: 768px) 658px, 100vw" className="object-cover" priority />
          )}
        </motion.div>
      </AnimatePresence>
      {machine.status === 'restocking' && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <span className="rounded-full border border-border-strong bg-card px-4 py-2 text-sm font-semibold">Restocking soon</span>
        </div>
      )}
    </motion.div>
  )
}
