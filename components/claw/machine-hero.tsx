import Image from 'next/image'
import type { Machine } from '@/lib/types'

export function MachineHero({ machine }: { machine: Machine }) {
  return (
    <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#d9d4cd] md:aspect-auto md:h-[560px]">
      {machine.video ? (
        <video
          key={machine.video}
          src={machine.video}
          poster={machine.image}
          autoPlay
          muted
          loop
          playsInline
          aria-label={machine.name}
          className="size-full object-cover"
        />
      ) : (
        <Image src={machine.image} alt={machine.name} fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" priority />
      )}
      {machine.status === 'restocking' && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <span className="rounded-full border border-border-strong bg-card px-4 py-2 text-sm font-semibold">Restocking soon</span>
        </div>
      )}
    </div>
  )
}
