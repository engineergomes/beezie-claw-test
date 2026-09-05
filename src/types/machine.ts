import type { Rarity } from './rarity'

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
