'use client'
import { useQuery } from '@tanstack/react-query'
import { machinesOptions } from '@/lib/api'
import { useClawStore } from '@/lib/store'
import { PaymentModal } from '@/components/payment/payment-modal'
import { RevealOverlay } from '@/components/reveal/reveal-overlay'
import { RevealVideo } from '@/components/reveal/reveal-video'
import { MachineHero } from './machine-hero'
import { MachinePanel } from './machine-panel'
import { MobileActionBar } from './mobile-action-bar'
import { RecentPulls } from './recent-pulls'
import { TopItems } from './top-items'

export function useCurrentMachine() {
  const machineId = useClawStore((s) => s.machineId)
  const { data } = useQuery(machinesOptions)
  return data?.find((m) => m.id === machineId) ?? data?.[0]
}

export function ClawPage() {
  const machine = useCurrentMachine()
  if (!machine) return null
  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-28 md:px-12 md:pb-12">
      <section className="grid gap-4 md:grid-cols-[560px_1fr] md:gap-6">
        <MachineHero machine={machine} />
        <MachinePanel machine={machine} />
      </section>
      <section className="mt-4 grid gap-4 md:mt-6 md:grid-cols-2 md:gap-6">
        <TopItems />
        <RecentPulls />
      </section>
      <MobileActionBar machine={machine} />
      <PaymentModal machine={machine} />
      <RevealVideo />
      <RevealOverlay />
    </main>
  )
}
