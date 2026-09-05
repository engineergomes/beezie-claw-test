import type { Rarity } from './rarity'

export type Item = {
  id: string
  name: string
  image: string
  /** Fair market value, in whole dollars. */
  fmv: number
  rarity: Rarity
  /** Wallet credit offered when the item is swapped instead of kept. */
  swapValue: number
}
