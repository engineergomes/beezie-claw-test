'use client'
import { motion } from 'motion/react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { useCurrentMachine } from '@/hooks/claw/use-current-machine'
import { PaymentModal } from '@/components/payment/payment-modal'
import { PreparingModal } from '@/components/payment/preparing/preparing-modal'
import { useResumePull } from '@/hooks/payment/use-resume-pull'
import { RevealOverlay } from '@/components/reveal/reveal-overlay'
import { RevealVideo } from '@/components/reveal/reveal-video'
import { stagger } from '@/lib/motion'
import { machinesOptions } from '@/services/machines'
import { MachineHero } from '@/components/claw/machine/machine-hero'
import { MachinePanel } from '@/components/claw/machine/machine-panel'
import { MobileActionBar } from '@/components/claw/mobile-action-bar'
import { RecentPulls } from '@/components/claw/recent-pulls'
import { TopItems } from '@/components/claw/top-items'

export function ClawPageView() {
  const machine = useCurrentMachine()
  const { isError, refetch } = useQuery(machinesOptions)

  useResumePull()

  if (!machine)
    return isError ? (
      <main className="flex flex-col items-center gap-4 px-4 py-24 text-center">
        <p className="text-sm text-secondary-foreground">Could not load the claw machines.</p>
        <Button onClick={() => refetch()}>Retry</Button>
      </main>
    ) : null

  return (
    <motion.main
      variants={stagger(0.08)}
      initial="hidden"
      animate="show"
      className="mx-auto max-w-[1440px] px-4 pb-28 md:px-12 md:pb-12"
    >
      <section className="grid gap-4 md:grid-cols-2 md:gap-6">
        <MachineHero machine={machine} />
        <MachinePanel machine={machine} />
      </section>
      <section className="mt-4 grid gap-4 md:mt-6 md:grid-cols-2 md:gap-6">
        <TopItems />
        <RecentPulls />
      </section>
      <MobileActionBar machine={machine} />
      <PaymentModal machine={machine} />
      <PreparingModal />
      <RevealVideo />
      <RevealOverlay />
    </motion.main>
  )
}
