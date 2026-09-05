import type { Item } from './item'
import type { PaymentMethod } from './payment'

/** One entry of the recent pulls feed. */
export type Pull = { id: string; item: Item; user: string; at: string }

/** Most pulls a single checkout can buy. */
export const MAX_QUANTITY = 10

/** Body of POST /api/pull. */
export type PullRequest = {
  machineId: string
  quantity: number
  paymentMethod: PaymentMethod
  signature: string
}
export type PullResult = { pullId: string; items: Item[]; expiresAt: string }
/** The paid request kept in localStorage until the items come back, so a reload can resume it. */
export type PendingPull = PullRequest

/** Body of POST /api/swap. */
export type SwapRequest = { pullId: string; itemIds: string[] }
export type SwapResult = { ok: true; credited: number }

/** Leaves the reveal: swap the given items (empty = keep everything), then record the pull. */
export type FinishReveal = (swapIds?: string[]) => Promise<void>
