import Image from 'next/image'
import { rarityGlow, usd } from '@/lib/format'
import type { Item, Rarity } from '@/lib/types'

const FMV_COLOR: Record<Rarity, string> = {
  'ultra-rare': 'text-rarity-ultra-rare',
  rare: 'text-rarity-rare',
  uncommon: 'text-rarity-uncommon',
  common: 'text-rarity-common',
  base: 'text-foreground',
}

export function ItemImage({ item, sizes, priority }: { item: Item; sizes: string; priority?: boolean }) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-md bg-white">
      <Image src={item.image} alt="" fill sizes={sizes} priority={priority} className="object-contain p-4" />
    </div>
  )
}

export function ItemCard({ item, children }: { item: Item; children?: React.ReactNode }) {
  return (
    <article
      className="rarity-glow flex h-full flex-col gap-1 rounded-[10px] border border-border-strong bg-secondary p-1"
      style={{ '--glow': rarityGlow(item.rarity) } as React.CSSProperties}
    >
      <ItemImage item={item} sizes="(min-width: 768px) 200px, 45vw" />
      <div className="flex flex-1 flex-col gap-2 px-2 py-1 md:py-1.5">
        <h4 className="line-clamp-2 min-h-[2.6em] text-[10px] font-medium leading-[1.3]">{item.name}</h4>
        {children ?? (
          <p className="mt-auto flex items-center gap-1.5 border-t border-border pt-2 leading-none">
            <span className="text-[10px] font-medium text-secondary-foreground">FMV</span>
            <span className={`text-xs font-semibold ${FMV_COLOR[item.rarity]}`}>{usd(item.fmv)}</span>
          </p>
        )}
      </div>
    </article>
  )
}
