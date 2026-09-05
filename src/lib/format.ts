import { Rarity, type Item } from '@/types'

export const usd = (value: number) => `$${value.toLocaleString('en-US')}`
export const pct = (value: number) => `${value.toFixed(2)}%`
// TODO: prices are whole dollars for now; work in cents before supporting decimals.
export const computeTotal = (price: number, quantity: number, discount = 0) =>
  Math.round(price * quantity * (1 - discount))

export const RARITY_ORDER: Rarity[] = [
  Rarity.UltraRare,
  Rarity.Rare,
  Rarity.Uncommon,
  Rarity.Common,
  Rarity.Base,
]

/** Highest tier among the items; base when empty. */
export function topRarity(items: Item[] = []): Rarity {
  const hasRarity = (rarity: Rarity) => items.some((item) => item.rarity === rarity)

  return RARITY_ORDER.find(hasRarity) ?? Rarity.Base
}

export const RARITY_LABEL: Record<Rarity, string> = {
  [Rarity.UltraRare]: 'Ultra-Rare',
  [Rarity.Rare]: 'Rare',
  [Rarity.Uncommon]: 'Uncommon',
  [Rarity.Common]: 'Common',
  [Rarity.Base]: 'Base',
}

export const RARITY_TEXT: Record<Rarity, string> = {
  [Rarity.UltraRare]: 'text-rarity-ultra-rare',
  [Rarity.Rare]: 'text-rarity-rare',
  [Rarity.Uncommon]: 'text-rarity-uncommon',
  [Rarity.Common]: 'text-rarity-common',
  [Rarity.Base]: 'text-foreground',
}

export const rarityColor = (rarity: Rarity) => `var(--rarity-${rarity})`

/** Colour for the `rarity-glow` utility (--glow) for uncommon and up; undefined (no glow) for common/base. */
export const rarityGlow = (rarity: Rarity) =>
  rarity === Rarity.UltraRare || rarity === Rarity.Rare || rarity === Rarity.Uncommon
    ? rarityColor(rarity)
    : undefined
