'use client'
import { useRevealVideo } from '@/hooks/reveal/use-reveal-video'
import type { Rarity } from '@/lib/types'

// One clip per tier, like the reference (white/blue/green/purple/gold).
// TODO: every tier points at the same clip until the per-tier assets exist. When they do, also
// preload the other four (ReactDOM.preload(href, { as: 'video' })) so the first pull never buffers.
const CLIP: Record<Rarity, string> = { 'ultra-rare': 'reveal', rare: 'reveal', uncommon: 'reveal', common: 'reveal', base: 'reveal' }

// Mounted once on page load so the file is fetched before the user ever pulls.
export function RevealVideo() {
  const { ref, active, rarity, showReveal, onKeyDown } = useRevealVideo()
  const clip = `/video/${CLIP[rarity]}`
  return (
    <video
      ref={ref}
      preload="auto"
      muted
      playsInline
      poster="/images/reveal-poster.webp"
      onEnded={showReveal}
      onClick={showReveal}
      tabIndex={active ? 0 : -1}
      onKeyDown={onKeyDown}
      aria-hidden={!active}
      className={`fixed inset-0 z-50 size-full cursor-pointer bg-black object-cover ${active ? '' : 'hidden'}`}
    >
      <source src={`${clip}-web.mp4`} media="(min-width: 768px)" type="video/mp4" />
      <source src={`${clip}-mobile.mp4`} type="video/mp4" />
    </video>
  )
}
