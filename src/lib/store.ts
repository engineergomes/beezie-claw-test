import { create } from 'zustand'
import { MAX_QUANTITY } from '@/types'
import type { PaymentMethod, PrepareStage, PullResult } from '@/types'

export type Flow = 'idle' | 'payment' | 'preparing' | 'video' | 'reveal'
type Promo = { code: string; discount: number }

type State = {
  machineId: string
  quantity: number
  paymentMethod: PaymentMethod
  promo: Promo | null
  flow: Flow
  stage: PrepareStage
  isVideoReady: boolean
  pull: PullResult | null
  selected: string[]
}
type Actions = {
  setMachine: (id: string) => void
  setQuantity: (quantity: number) => void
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

const clamp = (value: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.round(value) || 1))

export const useClawStore = create<State & Actions>()((set) => ({
  machineId: 'gold',
  quantity: 1,
  paymentMethod: 'beezie',
  promo: null,
  flow: 'idle',
  stage: 'confirming',
  isVideoReady: false,
  pull: null,
  selected: [],
  setMachine: (machineId) => set({ machineId, quantity: 1, promo: null }),
  setQuantity: (quantity) => set({ quantity: clamp(quantity) }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setPromo: (promo) => set({ promo }),
  openPayment: () => set({ flow: 'payment' }),
  closePayment: () => set({ flow: 'idle' }),
  startPreparing: (stage) => set({ flow: 'preparing', stage }),
  setStage: (stage) => set({ stage }),
  // Only the signing step is cancellable; once the tx is sent there is no going back to payment.
  cancelPreparing: () => set((state) => (state.stage === 'signing' ? { flow: 'payment' } : {})),
  setVideoReady: () => set({ isVideoReady: true }),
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
  reset: () => set({ flow: 'idle', pull: null, selected: [], quantity: 1, promo: null }),
}))
