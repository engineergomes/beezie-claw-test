'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { walletOptions } from '@/lib/api'
import { usd } from '@/lib/format'

const NAV = ['Marketplace', 'Claw', 'Leaderboard', 'Resources', 'More']

export function Header() {
  const { data: wallet } = useQuery(walletOptions)
  return (
    <header className="flex h-16 items-center justify-between px-4 md:h-21 md:px-10">
      <Link href="/" aria-label="Beezie home">
        <Image src="/images/icons/logo.svg" alt="" width={94} height={40} className="h-8 w-auto md:h-10" priority />
      </Link>
      <nav className="hidden gap-8 text-sm font-medium md:flex">
        {NAV.map((n) => (
          <Link key={n} href="#" className={n === 'Claw' ? 'flex items-center gap-1.5 text-primary' : 'text-foreground'}>
            {n === 'Claw' && <Image src="/images/icons/sparkles.svg" alt="" width={16} height={16} />}
            {n}
          </Link>
        ))}
      </nav>
      <div className="hidden items-center gap-6 md:flex">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-semibold">
          <Image src="/images/icons/wallet.svg" alt="" width={16} height={13} />
          {wallet ? usd(wallet.beezie) : '—'}
        </div>
        <Image src="/images/avatar.webp" alt="Your avatar" width={36} height={36} className="rounded-full" />
      </div>
    </header>
  )
}
