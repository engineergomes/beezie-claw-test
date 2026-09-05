'use client'
import { useEffect } from 'react'
import { useCheckout } from '@/hooks/payment/use-confirm-pull'

// A reload between "paid" and "items received" would orphan the payment. The signature saved in
// localStorage lets us re-ask the backend for the same pull on the next mount.
export function useResumePull() {
  const { resume } = useCheckout()
  useEffect(() => {
    resume()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
