'use client'
import { Minus, Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useQuantity } from '@/hooks/claw/use-quantity'
import { spring } from '@/lib/motion'

const stepButton =
  'flex size-8 items-center justify-center rounded-md text-foreground disabled:opacity-40'
const tap = { whileTap: { scale: 0.8 }, transition: spring.snappy }

export function QuantityStepper() {
  const { quantity, canDecrease, canIncrease, decrease, increase } = useQuantity()
  const [direction, setDirection] = useState(1)

  return (
    <div className="flex h-12 items-center gap-2 rounded-[10px] border border-border bg-secondary px-2 md:gap-3 md:px-3">
      <motion.button
        type="button"
        aria-label="Decrease quantity"
        className={stepButton}
        disabled={!canDecrease}
        onClick={() => {
          setDirection(-1)
          decrease()
        }}
        {...tap}
      >
        <Minus className="size-5" />
      </motion.button>
      <output
        aria-live="polite"
        className="relative h-6 w-6 overflow-hidden text-center text-base font-semibold"
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.span
            key={quantity}
            custom={direction}
            variants={{
              enter: (dir: number) => ({ y: dir * 16, opacity: 0 }),
              center: { y: 0, opacity: 1 },
              exit: (dir: number) => ({ y: -dir * 16, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={spring.snappy}
            className="absolute inset-0"
          >
            {quantity}
          </motion.span>
        </AnimatePresence>
      </output>
      <motion.button
        type="button"
        aria-label="Increase quantity"
        className={stepButton}
        disabled={!canIncrease}
        onClick={() => {
          setDirection(1)
          increase()
        }}
        {...tap}
      >
        <Plus className="size-5" />
      </motion.button>
    </div>
  )
}
