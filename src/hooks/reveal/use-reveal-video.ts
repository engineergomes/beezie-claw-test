'use client'
import { useEffect, useRef } from 'react'
import { useClawStore } from '@/lib/store'
import type { Item, Rarity } from '@/lib/types'

const RARITY_ORDER: Rarity[] = ['ultra-rare', 'rare', 'uncommon', 'common', 'base']
export const topRarity = (items: Item[] = []): Rarity => RARITY_ORDER.find((rarity) => items.some((item) => item.rarity === rarity)) ?? 'base'

export function useRevealVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const active = useClawStore((state) => state.flow === 'video')
  const rarity = useClawStore((state) => topRarity(state.pull?.items))
  const showReveal = useClawStore((state) => state.showReveal)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    // load() re-reads <source> children, which React swaps when the rarity changes.
    if (active) { video.load(); video.play().catch(showReveal); video.focus() } else { video.pause() }
  }, [active, showReveal])

  return {
    ref,
    active,
    rarity,
    showReveal,
    onKeyDown: (event: React.KeyboardEvent) => { if (event.key === 'Escape' || event.key === 'Enter') showReveal() },
  }
}
