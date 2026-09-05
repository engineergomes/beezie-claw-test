import type { Item, Rarity } from './types'

export const usd = (value: number) => `$${value.toLocaleString('en-US')}`
export const pct = (value: number) => `${value.toFixed(2)}%`
// TODO: prices are whole dollars for now; work in cents before supporting decimals.
export const computeTotal = (price: number, quantity: number, discount = 0) =>
  Math.round(price * quantity * (1 - discount))

export const RARITY_ORDER: Rarity[] = ['ultra-rare', 'rare', 'uncommon', 'common', 'base']
/** Highest tier among the items; base when empty. */
export function topRarity(items: Item[] = []): Rarity {
  const hasRarity = (rarity: Rarity) => items.some((item) => item.rarity === rarity)
  return RARITY_ORDER.find(hasRarity) ?? 'base'
}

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
