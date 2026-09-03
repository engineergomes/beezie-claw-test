'use client'
import { useQuery } from '@tanstack/react-query'
import { topItemsOptions } from '@/lib/api'
import { ItemCard } from './item-card'

export function TopItems() {
  const { data: items = [] } = useQuery(topItemsOptions)
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <h2 className="text-center text-xl font-semibold">Top Items</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        {items.map((it) => <li key={it.id}><ItemCard item={it} /></li>)}
      </ul>
    </section>
  )
}
