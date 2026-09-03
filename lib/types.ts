export type Rarity = 'ultra-rare' | 'rare' | 'uncommon' | 'common' | 'base'
export type Odds = { rarity: Rarity; pct: number; range: string }
export type MachineStatus = 'active' | 'restocking'
export type Machine = {
  id: string
  name: string
  description: string
  price: number
  points: number
  image: string
  video?: string
  avgValue: number
  status: MachineStatus
  odds: Odds[]
}
export type Item = { id: string; name: string; image: string; fmv: number; rarity: Rarity; swapValue: number }
export type Pull = { id: string; item: Item; user: string; price: number; at: string }
export type PullResult = { pullId: string; items: Item[]; expiresAt: string }
export type Wallet = { beezie: number; external: number }
export type PaymentMethod = 'beezie' | 'external' | 'card'
export type PromoResult = { valid: true; code: string; discount: number } | { valid: false }
export type SwapResult = { ok: true; credited: number }
