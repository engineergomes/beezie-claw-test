'use client'
import { motion } from 'motion/react'
import { useCurrentMachine } from '@/hooks/claw/use-current-machine'
import { PaymentModal } from '@/components/payment/payment-modal'
import { PreparingModal } from '@/components/payment/preparing-modal'
import { useResumePull } from '@/hooks/payment/use-resume-pull'
import { RevealOverlay } from '@/components/reveal/reveal-overlay'
import { RevealVideo } from '@/components/reveal/reveal-video'
import { stagger } from '@/lib/motion'
import { MachineHero } from './machine-hero'
import { MachinePanel } from './machine-panel'
import { MobileActionBar } from './mobile-action-bar'
import { RecentPulls } from './recent-pulls'
import { TopItems } from './top-items'

export function ClawPage() {
  const machine = useCurrentMachine()
  useResumePull()
  // TODO(quality): Expose loading/error from useCurrentMachine and render a retry state instead of
  // a blank page on query failure; keep operation recovery available while machine data is unavailable.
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
