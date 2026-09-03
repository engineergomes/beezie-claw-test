'use client'
import { ItemImage } from '@/components/claw/item-card'
import { Button } from '@/components/ui/button'
import { usd } from '@/lib/format'
import type { Item } from '@/lib/types'

type Props = { item: Item; busy: boolean; onFinish: (items: Item[], swapIds?: string[]) => void }

export function RevealSingle({ item, busy, onFinish }: Props) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 overflow-y-auto p-6 pt-14 md:flex-row md:gap-16 md:p-16">
      <div className="w-full max-w-[320px] md:max-w-[650px]">
        <ItemImage item={item} sizes="(min-width: 768px) 650px, 320px" priority />
      </div>
      <div className="w-full max-w-[580px] text-center md:text-left">
        <h2 className="text-2xl font-semibold md:text-4xl">{item.name}</h2>
        <p className="mt-6 text-sm text-secondary-foreground">Swap Value</p>
        <p className="text-4xl font-semibold text-primary md:text-6xl">{usd(item.swapValue)}</p>
        <div className="mt-8 flex flex-col gap-3">
          <Button size="lg" className="h-12 font-semibold" disabled={busy} onClick={() => onFinish([item], [item.id])}>Swap Now</Button>
          <Button size="lg" variant="secondary" className="h-12" disabled={busy} onClick={() => onFinish([item])}>Keep Item</Button>
        </div>
      </div>
    </div>
  )
}
