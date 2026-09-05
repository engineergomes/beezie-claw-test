import type { Transition, Variants } from 'motion/react'

export const spring = {
  soft: { type: 'spring', stiffness: 260, damping: 26 },
  snappy: { type: 'spring', stiffness: 500, damping: 30 },
  bouncy: { type: 'spring', stiffness: 400, damping: 20 },
} satisfies Record<string, Transition>

// Phone bottom sheets slide in from the bottom edge; no bounce, or the page would peek out underneath.
export const slideUp = {
  initial: { y: '100%' },
  animate: { y: 0 },
  exit: { y: '100%', transition: { duration: 0.2, ease: 'easeIn' } },
  transition: { type: 'spring', duration: 0.4, bounce: 0 },
} as const

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: spring.soft },
}

export const riseIn: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: spring.bouncy },
}

export const pop: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  show: { opacity: 1, scale: 1, transition: spring.bouncy },
}

export const stagger = (delay = 0.06): Variants => ({
  show: { transition: { staggerChildren: delay } },
})

// Cards below the fold cascade only when their list scrolls into view (useInView options). The
// bottom margin keeps a list whose top edge merely touches the viewport bottom from firing on load.
export const inView = { once: true, margin: '0px 0px -120px 0px' } as const

export const press = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.96 },
  transition: spring.snappy,
}
