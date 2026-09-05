'use client'
import { Pause, Play } from 'lucide-react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { fadeUp, spring } from '@/lib/motion'
import type { Machine } from '@/lib/types'

export function MachineHero({ machine }: { machine: Machine }) {
  // TODO(perf): Pause idle playback while covered by checkout/reveal or outside the viewport;
  // preserve the user's pause choice and honor reduced motion to avoid unnecessary video decoding.
  const [paused, setPaused] = useState(false) // paused: the still image replaces the idle video
  const showVideo = !!machine.video && !paused
  return (
    <motion.div
      variants={fadeUp}
      className="relative aspect-square overflow-hidden rounded-[15px] bg-[#d9d4cd] md:aspect-auto md:h-full md:rounded-[20px]"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={`${machine.id}-${showVideo}`}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={spring.soft}
          className="absolute inset-0"
        >
          {showVideo ? (
            <video
              src={machine.video}
              poster={machine.poster}
              autoPlay
              muted
              loop
              playsInline
              aria-label={machine.name}
              className="size-full object-cover"
            />
          ) : (
            <Image
              src={machine.poster}
              alt={machine.name}
              fill
              sizes="(min-width: 768px) 658px, 100vw"
              className="object-cover"
              priority
            />
          )}
        </motion.div>
      </AnimatePresence>
      {machine.video && (
        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? 'Play animation' : 'Pause animation'}
          aria-pressed={paused}
          className="absolute right-3 bottom-3 z-10 flex size-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 md:right-4 md:bottom-4"
        >
          {paused ? <Play className="size-4 fill-current" /> : <Pause className="size-4 fill-current" />}
        </button>
      )}
      {machine.status === 'restocking' && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <span className="rounded-full border border-border-strong bg-card px-4 py-2 text-sm font-semibold">
            Restocking soon
          </span>
        </div>
      )}
    </motion.div>
  )
}
