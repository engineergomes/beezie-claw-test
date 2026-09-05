'use client'
import Image from 'next/image'
import { motion, type Variants } from 'motion/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CountUp } from '@/components/ui/count-up'
import type { FinishReveal } from '@/hooks/reveal/use-finish-reveal'
import { RARITY_LABEL, rarityColor, usd } from '@/lib/format'
import { spring } from '@/lib/motion'
import type { Item } from '@/types'
import { Confetti } from './confetti'

type Props = { item: Item; isBusy: boolean; onFinish: FinishReveal }

// Choreography: the sheet arrives empty → the white box grows in with a loose, wobbly spring →
// the moment it first hits full size the title rises word by word → the rest fades in top-down.
type Phase = 'box' | 'title' | 'rest'

const BOX_DELAY = 0.25 // let the sheet land first
const boxSpring = { type: 'spring', stiffness: 260, damping: 11, delay: BOX_DELAY } as const

const word: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: spring.bouncy },
}
const words: Variants = { show: { transition: { staggerChildren: 0.07 } } }

const fade: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.35, ease: 'easeOut' } },
}
// Badge (above the title in the DOM) fades first at 0; the list below it starts one step later.
const fadeList: Variants = { show: { transition: { delayChildren: 0.15, staggerChildren: 0.15 } } }

export function RevealSingle({ item, isBusy, onFinish }: Props) {
  const glow = rarityColor(item.rarity)
  const [phase, setPhase] = useState<Phase>('box')
  const titleOn = phase !== 'box'
  const restOn = phase === 'rest'

  return (
    <div className="relative flex min-h-0 flex-1 flex-col gap-4 px-4 pt-12 pb-[calc(1rem+env(safe-area-inset-bottom))] md:flex-row md:items-center md:gap-8 md:px-12 md:py-8">
      {titleOn && <Confetti rarity={item.rarity} />}
      {/* No inner scroll: the slab is capped by viewport height (square, so width follows). */}
      <div className="relative mx-auto w-[min(100%,38dvh)] shrink-0 md:mx-0 md:w-[min(650px,calc(100dvh-8rem),45vw)]">
        <motion.span
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: BOX_DELAY + 0.2, duration: 0.6 }}
          className="glow-pulse absolute inset-[-10%] -z-10 rounded-full blur-3xl"
          style={{ background: `radial-gradient(closest-side, ${glow}, transparent 70%)` }}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={boxSpring}
          // First time the spring reaches full size (it then overshoots and settles) → cue the title.
          onUpdate={(latest) => {
            if (phase === 'box' && Number(latest.scale) >= 1) setPhase('title')
          }}
          className="relative aspect-square overflow-hidden rounded-[14px] bg-white"
        >
          <Image
            src={item.image}
            alt=""
            fill
            sizes="(min-width: 768px) 650px, 100vw"
            priority
            className="float-y object-contain p-8"
          />
          <span
            aria-hidden
            className="holo-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent mix-blend-overlay"
          />
        </motion.div>
      </div>

      <div className="flex min-h-0 w-full flex-col gap-[clamp(0.75rem,2.5vh,1.5rem)] md:gap-[clamp(1rem,4vh,2.5rem)]">
        <motion.p
          variants={fade}
          initial="hidden"
          animate={restOn ? 'show' : 'hidden'}
          className="flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{ color: glow, borderColor: glow }}
        >
          <span aria-hidden>✦</span>
          {RARITY_LABEL[item.rarity]} pull
        </motion.p>

        <motion.h2
          variants={words}
          initial="hidden"
          animate={titleOn ? 'show' : 'hidden'}
          onAnimationComplete={() => {
            if (titleOn) setPhase('rest')
          }}
          className="line-clamp-2 text-xl font-semibold leading-[1.4] md:text-[clamp(1.5rem,3.5vh,2.25rem)]"
        >
          {item.name.split(' ').map((text, i) => (
            <motion.span key={i} variants={word} className="mr-[0.3em] inline-block">
              {text}
            </motion.span>
          ))}
        </motion.h2>

        <motion.div
          variants={fadeList}
          initial="hidden"
          animate={restOn ? 'show' : 'hidden'}
          className="contents"
        >
          <motion.div variants={fade} className="flex flex-col gap-2.5">
            <p className="text-sm font-medium text-secondary-foreground md:text-base">Swap Value</p>
            <p className="text-4xl font-semibold leading-none text-primary md:text-[clamp(2.5rem,7vh,3.75rem)]">
              {restOn ? <CountUp value={item.swapValue} duration={1} /> : usd(0)}
            </p>
          </motion.div>
          <motion.div variants={fade} className="flex flex-col gap-3">
            <Button
              className="h-12 rounded-md text-sm font-semibold"
              disabled={isBusy}
              onClick={() => onFinish([item.id])}
            >
              Swap Now
            </Button>
            <Button
              variant="secondary"
              className="h-12 rounded-md border border-border text-sm font-medium"
              disabled={isBusy}
              onClick={() => onFinish()}
            >
              Keep Item
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
