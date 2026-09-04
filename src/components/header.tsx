'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useWallet } from '@/hooks/queries/use-wallet'
import { usd } from '@/lib/format'

const NAV = ['Marketplace', 'Claw', 'Leaderboard', 'Resources', 'More']

export function Header() {
  const { data: wallet } = useWallet()
  return (
    <header className="sticky top-0 z-50 flex h-16 bg-background items-center justify-between px-4 md:h-21 md:px-[50px]">
      <Link href="/" aria-label="Beezie home">
        <Image src="/images/icons/logo.svg" alt="" width={94} height={40} className="h-8 w-auto md:h-10" priority />
      </Link>
      <nav className="hidden items-center text-base font-medium md:flex">
        {NAV.map((label) => (
          <Link
            key={label}
            href="#"
            className={`flex h-10 items-center gap-[5px] px-5 ${label === 'Claw' ? 'bg-gradient-to-b from-[#ffb000] via-[#ffca28] to-[#ffe082] bg-clip-text text-transparent' : 'text-white'}`}
          >
            {label === 'Claw' && <Image src="/images/icons/sparkles.svg" alt="" width={16} height={16} />}
            {label}
          </Link>
        ))}
      </nav>
      <div className="hidden items-center gap-6 md:flex">
        <div className="flex h-10 items-center gap-2.5 rounded-[7px] bg-card px-4 text-sm font-medium">
          <Image src="/images/icons/wallet.svg" alt="" width={15} height={12} />
          {wallet ? usd(wallet.beezie) : '—'}
        </div>
        <Image src="/images/avatar.webp" alt="Your avatar" width={40} height={40} className="size-10 rounded-full" />
      </div>
    </header>
  )
}
