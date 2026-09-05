'use client'
import { useEffect } from 'react'
import { useCheckout } from '@/hooks/payment/use-confirm-pull'

/**
 * Recovers a pull that was paid but never delivered.
 *
 * After payment, the signature is saved to localStorage until the items come
 * back. If the user reloads in between, this hook finds that record on mount
 * and asks the backend for the same pull again, so the payment is not lost.
 * Mounted once, in `ClawPageView`.
 */
export function useResumePull() {
  const { resume } = useCheckout()

  useEffect(() => {
    resume()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
