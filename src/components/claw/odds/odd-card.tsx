'use client'
import { useEffect, useRef, useState } from 'react'
import { pct, RARITY_LABEL, RARITY_TEXT } from '@/lib/format'
import type { Odds } from '@/types'

/** Shake + soft glow whenever this card's percentage changes (not on first render). */
export function OddCard({ odd }: { odd: Odds }) {
  const prev = useRef(odd.pct)
  const [isBumping, setIsBumping] = useState(false)

  useEffect(() => {
    if (prev.current !== odd.pct) setIsBumping(true)

    prev.current = odd.pct
  }, [odd.pct])

  return (
    <li
      onAnimationEnd={() => setIsBumping(false)}
      className={`flex flex-col gap-2 rounded-sm border-l px-1.5 py-2 md:gap-1.5 md:px-2 md:py-3 ${RARITY_TEXT[odd.rarity]} ${isBumping ? 'odd-bump' : ''}`}
      style={{
        borderLeftColor: `var(--rarity-${odd.rarity})`,
        backgroundImage: `linear-gradient(90deg, color-mix(in srgb, var(--rarity-${odd.rarity}) 7%, transparent), transparent), linear-gradient(#2a2a2a, #2a2a2a)`,
      }}
    >
      <div className="flex flex-wrap justify-between gap-x-1 gap-y-1 text-[10px] font-medium leading-none md:font-semibold">
        <span>{RARITY_LABEL[odd.rarity]}</span>
        <span>{pct(odd.pct)}</span>
      </div>
      <p className="text-[8px] font-medium leading-none text-secondary-foreground md:text-[10px]">
        {odd.range}
      </p>
    </li>
  )
}
