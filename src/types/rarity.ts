export const Rarity = {
  UltraRare: 'ultra-rare',
  Rare: 'rare',
  Uncommon: 'uncommon',
  Common: 'common',
  Base: 'base',
} as const
export type Rarity = (typeof Rarity)[keyof typeof Rarity]
