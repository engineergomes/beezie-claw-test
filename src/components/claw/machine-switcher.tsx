'use client'
import Image from 'next/image'
import { useMachineSwitcher } from '@/hooks/claw/use-machine-switcher'
import { usd } from '@/lib/format'

export function MachineSwitcher({ currentId }: { currentId: string }) {
  const { others, setMachine } = useMachineSwitcher(currentId)
  return (
    <section className="flex flex-col gap-3 md:gap-2.5">
      <h3 className="text-sm font-semibold md:text-base">More Claw Machines</h3>
      <ul className="grid grid-cols-3 gap-2">
        {others.map((machine) => (
          <li key={machine.id}>
            <button
              type="button"
              onClick={() => setMachine(machine.id)}
              className="flex w-full flex-col items-center gap-1.5 rounded-[10px] border border-border-strong bg-secondary px-2 py-2.5 hover:border-primary md:gap-2 md:px-4 md:py-1.5"
            >
              <Image src={machine.image} alt="" width={32} height={32} className="size-8 rounded-[10px] object-cover" />
              <span className="flex flex-col items-center gap-0.5 md:gap-1">
                <span className="text-sm font-semibold leading-none">{usd(machine.price)}</span>
                <span className="text-[10px] font-medium text-secondary-foreground md:text-xs">{machine.name}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
