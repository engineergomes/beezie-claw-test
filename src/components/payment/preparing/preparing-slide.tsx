'use client'
import Image from 'next/image'
import { AnimatePresence, motion } from 'motion/react'
import { CountUp } from '@/components/ui/count-up'
import { RARITY_LABEL, rarityColor } from '@/lib/format'
import { spring } from '@/lib/motion'
import type { Item } from '@/types'

/** The white box, glow and chip stay put; only the slab inside swaps, shrinking out while the next grows in. */
export function PreparingSlide({ item }: { item: Item }) {
  const glow = rarityColor(item.rarity)

  return (
    <div className="relative w-full">
      <span
        key={`glow-${item.id}`}
        aria-hidden
        className="glow-pulse absolute inset-[-12%] -z-10 rounded-full blur-2xl"
        style={{ background: `radial-gradient(closest-side, ${glow}, transparent 70%)` }}
      />
      <div
        className="relative mx-auto aspect-square w-[min(100%,40dvh)] overflow-hidden rounded-md bg-white"
        style={{ perspective: 900 }}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.6, rotateY: 12 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}
            transition={spring.bouncy}
            className="absolute inset-0"
          >
            <Image
              src={item.image}
              alt=""
              fill
              sizes="320px"
              className="float-y object-contain p-4"
            />
          </motion.div>
        </AnimatePresence>
        <span
          aria-hidden
          className="holo-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent mix-blend-overlay"
        />
      </div>
      <motion.p
        key={`chip-${item.id}`}
        initial={{ opacity: 0, y: 8, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ ...spring.bouncy, delay: 0.2 }}
        className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium"
      >
        <span className="font-semibold" style={{ color: glow }}>
          {RARITY_LABEL[item.rarity]}
        </span>
        <span aria-hidden className="text-muted-foreground">
          ·
        </span>
        <span>
          Approx market value: <CountUp value={item.fmv} />
        </span>
      </motion.p>
    </div>
  )
}
