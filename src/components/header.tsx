'use client'
import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { WalletPill } from '@/components/wallet-pill'
import { useWalletGain } from '@/hooks/use-wallet-gain'
import { spring } from '@/lib/motion'

const NAV = ['Marketplace', 'Claw', 'Leaderboard', 'Resources', 'More']

export function Header() {
  const { balance, gain } = useWalletGain()

  return (
    <header className="sticky top-0 z-50 flex h-16 bg-background items-center justify-between px-4 md:h-21 md:px-[50px]">
      <Link href="/" aria-label="Beezie home">
        <Image
          src="/images/icons/logo.svg"
          alt=""
          width={94}
          height={40}
          className="h-8 w-auto md:h-10"
          priority
        />
      </Link>
      <nav className="hidden items-center text-base font-medium md:flex">
        {NAV.map((label) => (
          <Link
            key={label}
            href="#"
            className={`flex h-10 items-center gap-[5px] px-5 ${label === 'Claw' ? 'bg-gradient-to-b from-[#ffb000] via-[#ffca28] to-[#ffe082] bg-clip-text text-transparent' : 'text-white'}`}
          >
            {label === 'Claw' && (
              <Image src="/images/icons/sparkles.svg" alt="" width={16} height={16} />
            )}
            {label}
          </Link>
        ))}
      </nav>
      <div className="hidden items-center gap-6 md:flex">
        <WalletPill balance={balance} isGaining={!!gain} />
        <Image
          src="/images/avatar.webp"
          alt="Your avatar"
          width={40}
          height={40}
          className="size-10 rounded-full"
        />
      </div>
      {/* Mobile has no wallet in the header: drop a banner from the top for the gain, then tuck it away. */}
      <AnimatePresence>
        {gain && (
          <motion.div
            key="gain"
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={spring.soft}
            className="fixed inset-x-0 top-3 z-[60] flex justify-center md:hidden"
          >
            <WalletPill balance={balance} isGaining from={gain.from} />
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
