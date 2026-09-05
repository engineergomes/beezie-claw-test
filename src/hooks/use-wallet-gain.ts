'use client'
import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { walletOptions } from '@/services/wallet'

const GAIN_MS = 2200
const TOAST_MS = 4500 // sonner's default 4s toast plus its exit; the wallet takes the stage after it

/**
 * `shown` is the balance to display: it lags behind a gain until the "Swap success" toast has gone, then
 * jumps (and counts up) together with the `gain` window. Drops (payments) show immediately.
 */
export function useWalletGain() {
  const { data: wallet } = useQuery(walletOptions)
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
