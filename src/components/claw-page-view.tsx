'use client'
import { motion } from 'motion/react'
import { useCurrentMachine } from '@/hooks/claw/use-current-machine'
import { PaymentModal } from '@/components/payment/payment-modal'
import { PreparingModal } from '@/components/payment/preparing/preparing-modal'
import { useResumePull } from '@/hooks/payment/use-resume-pull'
import { RevealOverlay } from '@/components/reveal/reveal-overlay'
import { RevealVideo } from '@/components/reveal/reveal-video'
import { stagger } from '@/lib/motion'
import { MachineHero } from '@/components/claw/machine/machine-hero'
import { MachinePanel } from '@/components/claw/machine/machine-panel'
import { MobileActionBar } from '@/components/claw/mobile-action-bar'
import { RecentPulls } from '@/components/claw/recent-pulls'
import { TopItems } from '@/components/claw/top-items'

export function ClawPageView() {
  const machine = useCurrentMachine()

  useResumePull()

  // TODO: show an error with a retry instead of a blank page when machines fail to load.
  if (!machine) return null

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
