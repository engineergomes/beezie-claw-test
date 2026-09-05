import { create } from 'zustand'
import type { PaymentMethod, PrepareStage, PullResult } from './types'

export const MAX_QTY = 10
export type Flow = 'idle' | 'payment' | 'preparing' | 'video' | 'reveal'
type Promo = { code: string; discount: number }

type State = {
  machineId: string
  qty: number
  paymentMethod: PaymentMethod
  promo: Promo | null
  flow: Flow
  stage: PrepareStage
  videoReady: boolean
  pull: PullResult | null
  selected: string[]
}
type Actions = {
  setMachine: (id: string) => void
  setQty: (qty: number) => void
  setPaymentMethod: (method: PaymentMethod) => void
  setPromo: (promo: Promo | null) => void
  openPayment: () => void
  closePayment: () => void
  startPreparing: (stage: PrepareStage) => void
  setStage: (stage: PrepareStage) => void
  cancelPreparing: () => void
  setVideoReady: () => void
  startVideo: (pull: PullResult) => void
  showReveal: () => void
  toggleSelect: (id: string) => void
  selectAll: (ids: string[]) => void
  clearSelection: () => void
  reset: () => void
}

const clamp = (value: number) => Math.min(MAX_QTY, Math.max(1, Math.round(value) || 1))

export const useClawStore = create<State & Actions>()((set) => ({
  machineId: 'gold',
  qty: 1,
  paymentMethod: 'beezie',
  promo: null,
  flow: 'idle',
  stage: 'confirming',
  videoReady: false,
  pull: null,
  selected: [],
  setMachine: (machineId) => set({ machineId, qty: 1, promo: null }),
  setQty: (qty) => set({ qty: clamp(qty) }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setPromo: (promo) => set({ promo }),
  openPayment: () => set({ flow: 'payment' }),
  closePayment: () => set({ flow: 'idle' }),
  startPreparing: (stage) => set({ flow: 'preparing', stage }),
  setStage: (stage) => set({ stage }),
  // Only the signing step is cancellable; once the tx is sent there is no going back to payment.
  cancelPreparing: () => set((state) => (state.stage === 'signing' ? { flow: 'payment' } : {})),
  setVideoReady: () => set({ videoReady: true }),
  startVideo: (pull) => set({ flow: 'video', pull, selected: [] }),
  showReveal: () => set({ flow: 'reveal' }),
  toggleSelect: (id) =>
    set((state) => ({
      selected: state.selected.includes(id)
        ? state.selected.filter((selectedId) => selectedId !== id)
        : [...state.selected, id],
    })),
  selectAll: (ids) => set({ selected: ids }),
  clearSelection: () => set({ selected: [] }),
  reset: () => set({ flow: 'idle', pull: null, selected: [], qty: 1, promo: null }),
}))
