'use client'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect } from 'react'
import { usd } from '@/lib/format'

type Props = {
  value: number
  from?: number
  duration?: number
  format?: (value: number) => string
  className?: string
}

/** Counts from `from` (default 0) on mount, then tweens from the current value whenever `value` changes. */
export function CountUp({
  value,
  from = 0,
  duration = 0.6,
  format = usd,
  className = 'tabular-nums',
}: Props) {
  const reducedMotion = useReducedMotion()
  const count = useMotionValue(from)
  const text = useTransform(count, (v) => format(Math.round(v)))

  useEffect(() => {
    if (reducedMotion) {
      count.set(value)

      return
    }

    const controls = animate(count, value, { duration, ease: 'easeOut' })

    return () => controls.stop()
  }, [count, value, duration, reducedMotion])

  return <motion.span className={className}>{text}</motion.span>
}
