'use client'
import { useEffect, useRef } from 'react'
import { useClawStore } from '@/lib/store'

// Mounted once on page load so the file is fetched before the user ever pulls.
export function RevealVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const flow = useClawStore((s) => s.flow)
  const showReveal = useClawStore((s) => s.showReveal)
  const active = flow === 'video'

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (active) { v.currentTime = 0; v.play().catch(showReveal); v.focus() } else { v.pause() }
  }, [active, showReveal])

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
      onKeyDown={(e) => { if (e.key === 'Escape' || e.key === 'Enter') showReveal() }}
      aria-hidden={!active}
      className={`fixed inset-0 z-50 size-full cursor-pointer bg-black object-cover ${active ? '' : 'hidden'}`}
    >
      <source src="/video/reveal-web.mp4" media="(min-width: 768px)" type="video/mp4" />
      <source src="/video/reveal-mobile.mp4" type="video/mp4" />
    </video>
  )
}
