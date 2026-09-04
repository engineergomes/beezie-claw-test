'use client'
import { useTopItems } from '@/hooks/queries/use-top-items'
import { ItemCard } from './item-card'

export function TopItems() {
  const { data: items = [] } = useTopItems()
  return (
    <section className="flex flex-col gap-4 rounded-[14px] border border-border bg-card p-4 md:gap-6 md:rounded-[20px] md:px-5 md:py-8">
      <h2 className="text-center text-lg font-semibold md:text-2xl">Top Items</h2>
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
        {items.map((it) => <li key={it.id}><ItemCard item={it} /></li>)}
      </ul>
    </section>
  )
}
