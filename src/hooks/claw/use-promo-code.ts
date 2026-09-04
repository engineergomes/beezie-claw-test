'use client'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useClawStore } from '@/lib/store'
import { postPromo } from '@/services/promo'

export function usePromoCode() {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const promo = useClawStore((state) => state.promo)
  const setPromo = useClawStore((state) => state.setPromo)
  const apply = useMutation({
    mutationFn: postPromo,
    onSuccess: (result) => setPromo(result.valid ? { code: result.code, discount: result.discount } : null),
    onError: () => toast.error('Could not apply code', { description: 'Please try again.' }),
  })
  return {
    open,
    toggleOpen: () => setOpen((prev) => !prev),
    code,
    setCode,
    promo,
    invalid: !!apply.data && !apply.data.valid,
    canSubmit: !!code && !apply.isPending,
    submit: (event: React.FormEvent) => { event.preventDefault(); apply.mutate(code) },
  }
}
