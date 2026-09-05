import type { Item, Rarity } from './types'

export const usd = (value: number) => `$${value.toLocaleString('en-US')}`
export const pct = (value: number) => `${value.toFixed(2)}%`
// TODO(quality): Before supporting fractional prices, define a cents-based rounding policy shared
// with checkout and CountUp; rounding totals to whole dollars currently discards cents.
export const computeTotal = (price: number, qty: number, discount = 0) => Math.round(price * qty * (1 - discount))

export const RARITY_ORDER: Rarity[] = ['ultra-rare', 'rare', 'uncommon', 'common', 'base']
/** Highest tier among the items; base when empty. */
export const topRarity = (items: Item[] = []): Rarity =>
  RARITY_ORDER.find((rarity) => items.some((item) => item.rarity === rarity)) ?? 'base'

export const RARITY_LABEL = {
  'ultra-rare': 'Ultra-Rare',
  rare: 'Rare',
  uncommon: 'Uncommon',
  common: 'Common',
  base: 'Base',
} as const
export const RARITY_TEXT: Record<Rarity, string> = {
  'ultra-rare': 'text-rarity-ultra-rare',
  rare: 'text-rarity-rare',
  uncommon: 'text-rarity-uncommon',
  common: 'text-rarity-common',
  base: 'text-foreground',
}
export const rarityColor = (rarity: keyof typeof RARITY_LABEL) => `var(--rarity-${rarity})`
/** Colour for the `rarity-glow` utility (--glow) for uncommon and up; undefined (no glow) for common/base. */
export const rarityGlow = (rarity: keyof typeof RARITY_LABEL) =>
  rarity === 'ultra-rare' || rarity === 'rare' || rarity === 'uncommon' ? rarityColor(rarity) : undefined
