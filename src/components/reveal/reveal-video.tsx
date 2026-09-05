'use client'
import { motion } from 'motion/react'
import { useRevealVideo } from '@/hooks/reveal/use-reveal-video'
import { Rarity } from '@/types'

// One clip per tier, like the reference (white/blue/green/purple/gold).
// TODO: once there is one clip per tier, decide what to preload; don't download all five on page load.
const CLIP: Record<Rarity, string> = {
  [Rarity.UltraRare]: 'reveal',
  [Rarity.Rare]: 'reveal',
  [Rarity.Uncommon]: 'reveal',
  [Rarity.Common]: 'reveal',
  [Rarity.Base]: 'reveal',
}

// Like the reference: a black curtain dims the page over ~1s, then the clip cuts in and plays from
// frame 0; on the way out both fade under the reveal overlay. The <video> stays mounted
// (visibility, not display) so it keeps preloading.
const FADE = { duration: 0.8, ease: 'easeInOut' } as const
const HIDDEN = { opacity: 0, transitionEnd: { visibility: 'hidden' } } as const
const SHOWN = { opacity: 1, visibility: 'visible' } as const

// Mounted once on page load so the file is fetched before the user ever pulls.
export function RevealVideo() {
  const { ref, isActive, isDimmed, rarity, showReveal, onCanPlayThrough, onDimEnd, onKeyDown } =
    useRevealVideo()
  const clip = `/video/${CLIP[rarity]}`

  return (
    <>
      <motion.div
        aria-hidden
        initial={false}
        style={{ opacity: 0, visibility: 'hidden' }}
        animate={isActive ? SHOWN : HIDDEN}
        transition={FADE}
        onAnimationComplete={onDimEnd}
        className="fixed inset-0 z-50 bg-black"
      />
      <motion.video
        ref={ref}
        initial={false}
        style={{ opacity: 0, visibility: 'hidden' }} // first paint before hydration
        animate={isActive && isDimmed ? SHOWN : HIDDEN}
        transition={isActive ? { duration: 0 } : FADE}
        preload="auto"
        muted
        playsInline
        onEnded={showReveal}
        onCanPlayThrough={onCanPlayThrough}
        onClick={showReveal}
        tabIndex={isActive ? 0 : -1}
        onKeyDown={onKeyDown}
        aria-hidden={!isActive}
        className="fixed inset-0 z-50 size-full cursor-pointer bg-black object-cover"
      >
        <source src={`${clip}-web.mp4`} media="(min-width: 768px)" type="video/mp4" />
        <source src={`${clip}-mobile.mp4`} type="video/mp4" />
      </motion.video>
    </>
  )
}
