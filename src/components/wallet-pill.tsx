'use client'
import Image from 'next/image'
import { CountUp } from '@/components/ui/count-up'

/** Wallet pill: primary fill, shaking icon, pulsing glow and a counting number while `isGaining` is set. */
export function WalletPill({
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
