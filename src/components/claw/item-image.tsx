import Image from 'next/image'
import type { Item } from '@/types'

export function ItemImage({
  item,
  sizes,
  priority,
}: {
  item: Item
  sizes: string
  priority?: boolean
}) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-md bg-white">
      <Image
        src={item.image}
        alt=""
        fill
        sizes={sizes}
        priority={priority}
        className="object-contain p-4"
      />
    </div>
  )
}
