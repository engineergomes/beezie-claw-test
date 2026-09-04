export const usd = (value: number) => `$${value.toLocaleString('en-US')}`
export const pct = (value: number) => `${value.toFixed(2)}%`
export const computeTotal = (price: number, qty: number, discount = 0) => Math.round(price * qty * (1 - discount))

export const RARITY_LABEL = { 'ultra-rare': 'Ultra-Rare', rare: 'Rare', uncommon: 'Uncommon', common: 'Common', base: 'Base' } as const
export const rarityColor = (rarity: keyof typeof RARITY_LABEL) => `var(--rarity-${rarity})`
/** Colour for the `rarity-glow` utility (--glow) for uncommon and up; undefined (no glow) for common/base. */
export const rarityGlow = (rarity: keyof typeof RARITY_LABEL) =>
  rarity === 'ultra-rare' || rarity === 'rare' || rarity === 'uncommon' ? rarityColor(rarity) : undefined
