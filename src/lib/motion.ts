import type { Transition, Variants } from 'motion/react'

export const spring = {
  soft: { type: 'spring', stiffness: 260, damping: 26 },
  snappy: { type: 'spring', stiffness: 500, damping: 30 },
  bouncy: { type: 'spring', stiffness: 400, damping: 20 },
} satisfies Record<string, Transition>

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: spring.soft },
}

export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  show: { opacity: 1, scale: 1, transition: spring.bouncy },
}

export const stagger = (delay = 0.06): Variants => ({ show: { transition: { staggerChildren: delay } } })

export const press = { whileHover: { scale: 1.02 }, whileTap: { scale: 0.96 }, transition: spring.snappy }
