'use client'
import Image from 'next/image'
import { useQuery } from '@tanstack/react-query'
import { recentPullsOptions } from '@/lib/api'
import { usd } from '@/lib/format'

export function RecentPulls() {
  const { data: pulls = [] } = useQuery(recentPullsOptions)
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <h2 className="text-center text-xl font-semibold">Recent Pulls</h2>
      <ul className="mt-4 flex flex-col gap-2">
        {pulls.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl border border-border bg-background p-2">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-white">
              <Image src={p.item.image} alt="" fill sizes="64px" className="object-contain p-1" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold md:text-base">{p.item.name}</p>
              <p className="text-xs text-muted-foreground">{p.user}</p>
            </div>
            <p className="text-base font-semibold">{usd(p.price)}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
