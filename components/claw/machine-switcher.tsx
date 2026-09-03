'use client'
import Image from 'next/image'
import { usd } from '@/lib/format'
import { useClawStore } from '@/lib/store'
import type { Machine } from '@/lib/types'

export function MachineSwitcher({ machines, currentId }: { machines: Machine[]; currentId: string }) {
  const setMachine = useClawStore((s) => s.setMachine)
  return (
    <section>
      <h3 className="text-base font-semibold">More Claw Machines</h3>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {machines.filter((m) => m.id !== currentId).map((m) => (
          <li key={m.id}>
            <button type="button" onClick={() => setMachine(m.id)} className="flex w-full flex-col items-center gap-1 rounded-lg border border-border bg-card px-2 py-4 hover:border-border-strong">
              <Image src={m.image} alt="" width={40} height={40} className="size-10 rounded object-cover" />
              <span className="text-base font-semibold">{usd(m.price)}</span>
              <span className="text-xs text-muted-foreground">{m.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
