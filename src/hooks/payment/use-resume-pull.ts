'use client'
import { useEffect } from 'react'
import { useCheckout } from '@/hooks/payment/use-confirm-pull'

/** On mount, resumes a paid pull left in localStorage by a reload before the items came back. */
export function useResumePull() {
  const { resume } = useCheckout()
  useEffect(() => {
    resume()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
