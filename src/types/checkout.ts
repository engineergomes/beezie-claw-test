import type { PaymentMethod } from './payment'

/** Which screen of the pull flow is showing. */
export type Flow = 'idle' | 'payment' | 'preparing' | 'video' | 'reveal'
/** A promo code accepted by the API; `discount` is a fraction (0.1 = 10% off). */
export type Promo = { code: string; discount: number }
/** What `useCheckout().start` needs; `signature` is set only when resuming an already paid pull. */
export type CheckoutRequest = {
  machineId: string
  quantity: number
  paymentMethod: PaymentMethod
  total: number
  signature?: string
}
