'use client'
import { useEffect, useRef } from 'react'
import { useClawStore } from '@/lib/store'

export function useRevealVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const active = useClawStore((state) => state.flow === 'video')
  const showReveal = useClawStore((state) => state.showReveal)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (active) { video.currentTime = 0; video.play().catch(showReveal); video.focus() } else { video.pause() }
  }, [active, showReveal])

  return {
    ref,
    active,
    showReveal,
    onKeyDown: (event: React.KeyboardEvent) => { if (event.key === 'Escape' || event.key === 'Enter') showReveal() },
  }
}
