import type { Item, Machine, Pull, PullResult, PromoResult, Rarity, Wallet } from './types'

export function rarityFor(fmv: number): Rarity {
  if (fmv >= 8001) return 'ultra-rare'
  if (fmv >= 5001) return 'rare'
  if (fmv >= 1501) return 'uncommon'
  if (fmv >= 501) return 'common'
  return 'base'
}

const card = (id: string, name: string, file: string, fmv: number, swapValue: number): Item => ({
  id, name, image: `/images/cards/${file}.webp`, fmv, rarity: rarityFor(fmv), swapValue,
})

export const ITEMS: Item[] = [
  card('pikachu-poncho', '2016 Japanese Promo Poncho Wear Pikachu #231 PSA 10', 'pikachu-poncho', 14200, 3500),
  card('mewtwo', '2002 Legendary Collection Mewtwo #29 CGC 10', 'mewtwo', 4200, 3800),
  card('umbreon', '2021 Evolving Skies Umbreon VMAX #215 PSA 10', 'umbreon', 1800, 900),
  card('togepi', '2019 Cosmic Eclipse Togepi & Cleffa & Igglybuff GX #143 PSA 10', 'togepi', 600, 200),
  card('rayquaza', '2021 Evolving Skies Rayquaza VMAX #218 PSA 10', 'rayquaza', 1200, 600),
  card('gengar', '2021 Fusion Strike Gengar VMAX #271 PSA 10', 'gengar', 900, 450),
  card('karen-umbreon', "2001 Japanese VS 1st Edition Karen's Umbreon #91 PSA 9", 'karen-umbreon', 2500, 1200),
  card('mega-etb', 'Pokemon Mega Evolution Elite Trainer Box', 'mega-evolution-etb', 120, 60),
  card('garchomp', '2024 Paldean Fates Garchomp EX #260 PSA 9', 'garchomp', 100, 50),
  card('pikachu-art', '2023 Pokemon SV-P Pikachu Art Rare PSA 10', 'pikachu-art', 800, 400),
  card('pikachu-special', '2023 Pokemon Special Box Pikachu PSA 10', 'pikachu-special', 700, 350),
  card('venusaur', '2013 Japanese XY Venusaur EX PSA 10', 'venusaur', 950, 475),
  card('nba-prizm', '2020-21 Panini Prizm NBA Blaster Box', 'nba-prizm', 300, 150),
  card('nba-hoops', '2020-21 Panini NBA Hoops Hobby Box', 'nba-hoops', 250, 125),
  card('topps', '2021 Topps Heritage Baseball Blaster Box', 'topps-baseball', 80, 40),
]

const ODDS: Machine['odds'] = [
  { rarity: 'ultra-rare', pct: 0.72, range: '$8001+' },
  { rarity: 'rare', pct: 0.19, range: '$5001 - $8000' },
  { rarity: 'uncommon', pct: 3.48, range: '$1501 - $5000' },
  { rarity: 'common', pct: 21.08, range: '$501 - $1500' },
  { rarity: 'base', pct: 75.05, range: '$250 - $500' },
]

export const MACHINES: Machine[] = [
  { id: 'gold', name: 'Pokémon Gold Claw', description: "Every pull is a statement piece, every grail secured with Brink's and tokenized on Beezie.", price: 500, points: 250, image: '/images/machine-gold.webp', video: '/video/idle.mp4', avgValue: 505, status: 'active', odds: ODDS },
  { id: 'silver', name: 'Silver Claw', description: 'Graded slabs and sealed product, vaulted and tokenized on Beezie.', price: 100, points: 500, image: '/images/machine-silver.webp', video: '/video/idle.mp4', avgValue: 120, status: 'active', odds: ODDS },
  { id: 'platinum', name: 'TCG Platinum', description: 'Top-tier TCG slabs only. Restocking with fresh grails.', price: 500, points: 250, image: '/images/machine-platinum.webp', video: '/video/idle.mp4', avgValue: 540, status: 'restocking', odds: ODDS },
  { id: 'wildcard', name: 'Wildcard', description: 'Anything goes: cards, boxes, collectibles.', price: 30, points: 15, image: '/images/machine-wildcard.webp', video: '/video/idle.mp4', avgValue: 35, status: 'active', odds: ODDS },
]

const jitter = (value: number) => Math.max(0, +(value + (Math.random() - 0.5) * 0.1).toFixed(2))

export function getMachines(): Machine[] {
  return MACHINES.map((machine) => ({ ...machine, odds: machine.odds.map((odd) => ({ ...odd, pct: jitter(odd.pct) })) }))
}

export function getTopItems(): Item[] {
  return ITEMS.slice(0, 9)
}

export function getRecentPulls(): Pull[] {
  const users = ['Lebnani', 'kaito', 'mira.eth', 'slabking', 'noor', 'tj']
  return users.map((user, i) => {
    const item = ITEMS[(i + 8) % ITEMS.length]
    return { id: `pull-${i}`, item, user, price: item.swapValue, at: new Date(Date.now() - i * 60_000).toISOString() }
  })
}

export function getWallet(): Wallet {
  return { beezie: 2500, external: 50 }
}

export function createPull(machineId: string, qty: number): PullResult {
  const pool = [...ITEMS].sort(() => Math.random() - 0.5)
  return {
    pullId: `${machineId}-${Date.now()}`,
    items: Array.from({ length: qty }, (_, i) => pool[i % pool.length]),
    expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
  }
}

export function applyPromo(code: string): PromoResult {
  return code.trim().toUpperCase() === 'BEEZIE10' ? { valid: true, code: 'BEEZIE10', discount: 0.1 } : { valid: false }
}
