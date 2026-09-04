'use client'
import { useRevealVideo } from '@/hooks/reveal/use-reveal-video'

// Mounted once on page load so the file is fetched before the user ever pulls.
export function RevealVideo() {
  const { ref, active, showReveal, onKeyDown } = useRevealVideo()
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
      <source src="/video/reveal-web.mp4" media="(min-width: 768px)" type="video/mp4" />
      <source src="/video/reveal-mobile.mp4" type="video/mp4" />
    </video>
  )
}
