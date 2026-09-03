import { create } from 'zustand'
import type { PaymentMethod, PullResult } from './types'

export const MAX_QTY = 10
export type Flow = 'idle' | 'payment' | 'video' | 'reveal'
type Promo = { code: string; discount: number }

type State = {
  machineId: string
  qty: number
  paymentMethod: PaymentMethod
  promo: Promo | null
  flow: Flow
  pull: PullResult | null
  selected: string[]
}
type Actions = {
  setMachine: (id: string) => void
  setQty: (n: number) => void
  setPaymentMethod: (m: PaymentMethod) => void
  setPromo: (p: Promo | null) => void
  openPayment: () => void
  closePayment: () => void
  startVideo: (pull: PullResult) => void
  showReveal: () => void
  toggleSelect: (id: string) => void
  selectAll: (ids: string[]) => void
  clearSelection: () => void
  reset: () => void
}

const clamp = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.round(n) || 1))

export const useClawStore = create<State & Actions>()((set) => ({
  machineId: 'gold',
  qty: 1,
  paymentMethod: 'beezie',
  promo: null,
  flow: 'idle',
  pull: null,
  selected: [],
  setMachine: (machineId) => set({ machineId, qty: 1, promo: null }),
  setQty: (n) => set({ qty: clamp(n) }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setPromo: (promo) => set({ promo }),
  openPayment: () => set({ flow: 'payment' }),
  closePayment: () => set({ flow: 'idle' }),
  startVideo: (pull) => set({ flow: 'video', pull, selected: [] }),
  showReveal: () => set({ flow: 'reveal' }),
  toggleSelect: (id) =>
    set((s) => ({ selected: s.selected.includes(id) ? s.selected.filter((x) => x !== id) : [...s.selected, id] })),
  selectAll: (ids) => set({ selected: ids }),
  clearSelection: () => set({ selected: [] }),
  reset: () => set({ flow: 'idle', pull: null, selected: [], qty: 1, promo: null }),
}))
