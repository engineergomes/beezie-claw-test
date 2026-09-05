'use client'
import { useMemo } from 'react'
import { createPortal } from 'react-dom'
import { rarityColor } from '@/lib/format'
import { Rarity } from '@/types'

// More pieces the rarer the pull; none for base so the screen stays honest about a $30 hit.
const COUNT: Record<Rarity, number> = {
  [Rarity.UltraRare]: 90,
  [Rarity.Rare]: 60,
  [Rarity.Uncommon]: 36,
  [Rarity.Common]: 18,
  [Rarity.Base]: 0,
}

/**
 * Falling confetti in the rarity colour plus white and gold. Pure CSS, one-shot, off under reduced motion.
 * Portalled to <body> and fixed over the viewport so it falls across the whole screen, above the
 * modal (which is z-50 and transformed, so a `fixed` child of it would be trapped inside).
 */
export function Confetti({ rarity }: { rarity: Rarity }) {
  const pieces = useMemo(() => {
    const colors = [rarityColor(rarity), '#ffffff', 'var(--primary)']
    // Narrow screens get half the pieces: less of a curtain, and fewer layers for a phone GPU.
    const count = window.matchMedia('(max-width: 767px)').matches
      ? COUNT[rarity] / 2
      : COUNT[rarity]

    return Array.from({ length: count }, (_, i) => ({
      left: `${(i * 37) % 100}%`,
      delay: `${((i * 13) % 20) / 10}s`,
      duration: `${2.6 + ((i * 7) % 10) / 6}s`,
      size: 5 + ((i * 3) % 6),
      color: colors[i % colors.length],
      round: i % 4 === 0,
    }))
  }, [rarity])

  if (!pieces.length) return null

  return createPortal(
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`confetti-fall absolute -top-4 ${p.round ? 'rounded-full' : 'rounded-[1px]'}`}
          style={{
            left: p.left,
            width: p.size,
            height: p.round ? p.size : p.size * 1.6,
            background: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>,
    document.body,
  )
}
