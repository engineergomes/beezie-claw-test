'use client'
import Image from 'next/image'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { CountUp } from '@/components/ui/count-up'
import { useWallet } from '@/hooks/queries/use-wallet'
import { spring } from '@/lib/motion'

const GAIN_MS = 2200
const TOAST_MS = 4500 // sonner's default 4s toast plus its exit; the wallet takes the stage after it

const NAV = ['Marketplace', 'Claw', 'Leaderboard', 'Resources', 'More']

/**
 * `shown` is the balance to display: it lags behind a gain until the "Swap success" toast has gone, then
 * jumps (and counts up) together with the `gain` window. Drops (payments) show immediately.
 */
function useWalletGain() {
  const { data: wallet } = useWallet()
  const balance = wallet?.beezie
  const prev = useRef(balance)
  const [shown, setShown] = useState(balance)
  const [gain, setGain] = useState<{ from: number } | null>(null)

  useEffect(() => {
    const before = prev.current

    prev.current = balance

    if (balance === undefined || before === undefined || balance <= before) {
      setShown(balance)

      return
    }

    const show = setTimeout(() => {
      setGain({ from: before })
      setShown(balance)
    }, TOAST_MS)
    const hide = setTimeout(() => setGain(null), TOAST_MS + GAIN_MS)

    return () => {
      clearTimeout(show)
      clearTimeout(hide)
    }
  }, [balance])

  return { balance: shown, gain }
}

/** Wallet pill: primary fill, shaking icon, pulsing glow and a counting number while `isGaining` is set. */
function WalletPill({
  balance,
  isGaining,
  from,
}: {
  balance?: number
  isGaining: boolean
  from?: number
}) {
  return (
    <div
      className={`relative isolate flex h-10 min-w-[7.5rem] items-center justify-between gap-2.5 rounded-[7px] px-4 text-sm font-medium transition-colors duration-300 ${isGaining ? 'bg-primary text-black' : 'bg-card'}`}
    >
      {/* Breathing glow behind the pill while the balance climbs; same glow-pulse as the reveal, sped up. */}
      {isGaining && (
        <span
          aria-hidden
          className="glow-pulse absolute -inset-1.5 -z-10 rounded-[10px] bg-primary blur-md"
          style={{ animationDuration: '0.9s' }}
        />
      )}
      <Image
        src="/images/icons/wallet.svg"
        alt=""
        width={15}
        height={12}
        className={isGaining ? 'wallet-shake invert' : ''}
      />
      <span className="text-right tabular-nums">
        {balance !== undefined ? <CountUp value={balance} from={from} duration={1.2} /> : '—'}
      </span>
    </div>
  )
}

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
