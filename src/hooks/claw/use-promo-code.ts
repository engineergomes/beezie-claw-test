'use client'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useClawStore } from '@/lib/store'
import { postPromo } from '@/services/promo'

/**
 * Everything the promo code form needs.
 *
 * Owns the collapsed/expanded state (`isOpen`, `toggleOpen`) and the text being
 * typed (`code`, `setCode`). `submit` sends the code to `/api/promo`; a valid
 * code is stored in the claw store as `promo` and applied to the order total,
 * an invalid one sets `isInvalid` so the input can show an error. `cancel`
 * removes an applied promo.
 */
export function usePromoCode() {
  const [isOpen, setIsOpen] = useState(false)
  const [code, setCode] = useState('')
  const promo = useClawStore((state) => state.promo)
  const setPromo = useClawStore((state) => state.setPromo)
  const apply = useMutation({
    mutationFn: postPromo,
    onSuccess: (result) => {
      if (result.valid) {
        setPromo({ code: result.code, discount: result.discount })
        toast.success(`${result.code} applied`, {
          description: `${result.discount * 100}% off your pull`,
        })
      } else {
        setPromo(null)
        toast.error('Invalid code', { description: 'Check the code and try again.' })
      }
    },
    onError: () => toast.error('Could not apply code', { description: 'Please try again.' }),
  })
  const isInvalid = !!apply.data && !apply.data.valid
  const canSubmit = !!code && !apply.isPending

  const toggleOpen = () => setIsOpen((prev) => !prev)
  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    apply.mutate(code)
  }
  const cancel = () => {
    setPromo(null)
    apply.reset()
  }

  return {
    isOpen,
    toggleOpen,
    code,
    setCode,
    promo,
    isInvalid,
    canSubmit,
    submit,
    cancel,
  }
}
