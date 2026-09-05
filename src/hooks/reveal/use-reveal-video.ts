'use client'
import { useEffect, useRef, useState } from 'react'
import { useClawStore } from '@/lib/store'
import { topRarity } from '@/lib/format'

/**
 * Controls the reveal clip that plays between payment and the reveal screen.
 *
 * Provides the `ref` and event handlers for the `<video>`: loads the clip when
 * the flow enters `video`, starts playing only after the black curtain has fully
 * covered the page (`onDimEnd`), and reports `onCanPlayThrough` so checkout
 * knows the clip is buffered. Enter or Escape skips to the reveal.
 */
export function useRevealVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const active = useClawStore((state) => state.flow === 'video')
  const rarity = useClawStore((state) => topRarity(state.pull?.items))
  const showReveal = useClawStore((state) => state.showReveal)
  const setVideoReady = useClawStore((state) => state.setVideoReady)
  // True once the black curtain has fully covered the page; only then is the clip shown and played,
  // so no poster/paused frame is ever visible mid-fade.
  const [dimmed, setDimmed] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    // load() re-reads <source> children, which React swaps when the rarity changes.
    // TODO: only load() when the source actually changed; otherwise just rewind.
    if (active) {
      video.load()
    } else {
      video.pause()
    }
  }, [active])

  return {
    ref,
    active,
    dimmed,
    rarity,
    showReveal,
    // Gate for the "What you can pull" modal: the clip is buffered, safe to play without stalling.
    onCanPlayThrough: setVideoReady,
    // Fires at the end of both the curtain's fade-in and fade-out.
    onDimEnd: async () => {
      if (!active) return setDimmed(false)
      setDimmed(true)
      ref.current?.focus()
      try {
        await ref.current?.play()
      } catch {
        showReveal()
      }
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') showReveal()
    },
  }
}
