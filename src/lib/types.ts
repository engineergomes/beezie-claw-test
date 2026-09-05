export const Rarity = {
  UltraRare: 'ultra-rare',
  Rare: 'rare',
  Uncommon: 'uncommon',
  Common: 'common',
  Base: 'base',
} as const
export type Rarity = (typeof Rarity)[keyof typeof Rarity]
export type Odds = { rarity: Rarity; pct: number; range: string }
export type MachineStatus = 'active' | 'restocking'
export type Machine = {
  id: string
  name: string
  description: string
  price: number
  points: number
  image: string
  /** Still frame of the idle video, shown when the animation is paused (or unavailable). */
  poster: string
  video?: string
  avgValue: number
  status: MachineStatus
  odds: Odds[]
}
export type Item = { id: string; name: string; image: string; fmv: number; rarity: Rarity; swapValue: number }
export type Pull = { id: string; item: Item; user: string; at: string }
export type PullResult = { pullId: string; items: Item[]; expiresAt: string }
export type Wallet = { beezie: number; external: number }
export type PaymentMethod = 'beezie' | 'external' | 'card'
// signing: wallet popup open · confirming: tx sent, waiting for the chain · fulfilling: paid, backend drawing items
export type PrepareStage = 'signing' | 'confirming' | 'fulfilling'
export type PromoResult = { valid: true; code: string; discount: number } | { valid: false }
export type SwapResult = { ok: true; credited: number }
