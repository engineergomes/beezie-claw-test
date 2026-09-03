import Image from 'next/image'
import { usd } from '@/lib/format'
import type { Item, Rarity } from '@/lib/types'

const FMV_COLOR: Record<Rarity, string> = {
  'ultra-rare': 'text-rarity-ultra-rare', rare: 'text-rarity-rare', uncommon: 'text-rarity-uncommon', common: 'text-rarity-common', base: 'text-foreground',
}

export function ItemImage({ item, sizes, priority }: { item: Item; sizes: string; priority?: boolean }) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-lg bg-white">
      <Image src={item.image} alt={item.name} fill sizes={sizes} priority={priority} className="object-contain p-4" />
    </div>
  )
}

export function ItemCard({ item, children }: { item: Item; children?: React.ReactNode }) {
  return (
    <article className="flex flex-col gap-2 rounded-xl border border-border bg-card p-2">
      <ItemImage item={item} sizes="(min-width: 768px) 170px, 45vw" />
      <h4 className="line-clamp-2 text-xs font-medium">{item.name}</h4>
      {children ?? (
        <p className="mt-auto border-t border-border pt-2 text-xs">
          <span className="text-muted-foreground">FMV </span>
          <span className={`font-semibold ${FMV_COLOR[item.rarity]}`}>{usd(item.fmv)}</span>
        </p>
      )}
    </article>
  )
}
