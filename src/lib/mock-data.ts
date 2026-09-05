import {
  Rarity,
  type Item,
  type Machine,
  type Pull,
  type PullResult,
  type PromoResult,
  type Wallet,
} from '@/types'

export function rarityFor(fmv: number): Rarity {
  if (fmv >= 8001) return Rarity.UltraRare
  if (fmv >= 5001) return Rarity.Rare
  if (fmv >= 1501) return Rarity.Uncommon
  if (fmv >= 501) return Rarity.Common

  return Rarity.Base
}

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)]

const card = (id: string, name: string, file: string, fmv: number, swapValue: number): Item => ({
  id,
  name,
  image: `/images/cards/${file}.webp`,
  fmv,
  rarity: rarityFor(fmv),
  swapValue,
})

export const ITEMS: Item[] = [
  card(
    'pikachu-poncho',
    '2016 Japanese Promo Poncho Wear Pikachu #231 PSA 10',
    'pikachu-poncho',
    14200,
    3500,
  ),
  card('mewtwo', '2002 Legendary Collection Mewtwo #29 CGC 10', 'mewtwo', 4200, 3800),
  card('umbreon', '2021 Evolving Skies Umbreon VMAX #215 PSA 10', 'umbreon', 1800, 900),
  card(
    'togepi',
    '2019 Cosmic Eclipse Togepi & Cleffa & Igglybuff GX #143 PSA 10',
    'togepi',
    600,
    200,
  ),
  card('rayquaza', '2021 Evolving Skies Rayquaza VMAX #218 PSA 10', 'rayquaza', 1200, 600),
  card('gengar', '2021 Fusion Strike Gengar VMAX #271 PSA 10', 'gengar', 900, 450),
  card(
    'karen-umbreon',
    "2001 Japanese VS 1st Edition Karen's Umbreon #91 PSA 9",
    'karen-umbreon',
    2500,
    1200,
  ),
  card('mega-etb', 'Pokemon Mega Evolution Elite Trainer Box', 'mega-evolution-etb', 120, 60),
  card('garchomp', '2024 Paldean Fates Garchomp EX #260 PSA 9', 'garchomp', 100, 50),
  card('pikachu-art', '2023 Pokemon SV-P Pikachu Art Rare PSA 10', 'pikachu-art', 800, 400),
  card('pikachu-special', '2023 Pokemon Special Box Pikachu PSA 10', 'pikachu-special', 700, 350),
  card('venusaur', '2013 Japanese XY Venusaur EX PSA 10', 'venusaur', 950, 475),
  card('nba-prizm', '2020-21 Panini Prizm NBA Blaster Box', 'nba-prizm', 300, 150),
  card('nba-hoops', '2020-21 Panini NBA Hoops Hobby Box', 'nba-hoops', 250, 125),
  card('topps', '2021 Topps Heritage Baseball Blaster Box', 'topps-baseball', 80, 40),
  // Higher grades of the same cards, so the rare/ultra-rare tiers show up in Top Items and the feed.
  card(
    'karen-umbreon-10',
    "2001 Japanese VS 1st Edition Karen's Umbreon #91 PSA 10",
    'karen-umbreon',
    12000,
    9500,
  ),
  card('mewtwo-psa10', '2002 Legendary Collection Mewtwo #29 PSA 10', 'mewtwo', 9500, 8000),
  card(
    'gengar-pristine',
    '2021 Fusion Strike Gengar VMAX #271 CGC 10 Pristine',
    'gengar',
    6200,
    5000,
  ),
  card(
    'rayquaza-pristine',
    '2021 Evolving Skies Rayquaza VMAX #218 CGC 10 Pristine',
    'rayquaza',
    5600,
    4500,
  ),
  card('umbreon-cgc', '2021 Evolving Skies Umbreon VMAX #215 CGC 10', 'umbreon', 2200, 1100),
]

// Monotonic (rarer = less likely) and summing to 100. Only the recent-pulls feed rolls against these;
// the claw's own draw (createPull) stays uniform so a demo reveal shows the whole spread of items.
const ODDS: Machine['odds'] = [
  { rarity: Rarity.UltraRare, pct: 0.4, range: '$8001+' },
  { rarity: Rarity.Rare, pct: 1.1, range: '$5001 - $8000' },
  { rarity: Rarity.Uncommon, pct: 3.5, range: '$1501 - $5000' },
  { rarity: Rarity.Common, pct: 20, range: '$501 - $1500' },
  { rarity: Rarity.Base, pct: 75, range: 'Up to $500' },
]

const BY_RARITY = Object.groupBy(ITEMS, (item) => item.rarity) as Record<Rarity, Item[]>

// The feed rolls against a warmer table than the machine advertises, so common/uncommon show up often enough
// to keep the list lively. Demo-only; the real feed is whatever the backend streams.
const FEED_ODDS: Machine['odds'] = ODDS.map((odd) => ({
  ...odd,
  pct: {
    [Rarity.UltraRare]: 1,
    [Rarity.Rare]: 2,
    [Rarity.Uncommon]: 12,
    [Rarity.Common]: 35,
    [Rarity.Base]: 50,
  }[odd.rarity],
}))

/** Rolls a rarity by the odds table, then a random item of that rarity. `roll` is 0-100 (injectable for tests). */
export function drawItem(odds: Machine['odds'] = ODDS, roll = Math.random() * 100): Item {
  let acc = 0
  const hit = odds.find((odd) => (acc += odd.pct) > roll) ?? odds[odds.length - 1]

  return pick(BY_RARITY[hit.rarity])
}

export const MACHINES: Machine[] = [
  {
    id: 'gold',
    name: 'Pokémon Gold Claw',
    description:
      "Every pull is a statement piece, every grail secured with Brink's and tokenized on Beezie.",
    price: 500,
    points: 250,
    image: '/images/machine-gold.webp',
    poster: '/images/machine-idle.webp',
    video: '/video/idle.mp4',
    avgValue: 505,
    status: 'active',
    odds: ODDS,
  },
  {
    id: 'platinum',
    name: 'TCG Platinum',
    description: 'Top-tier TCG slabs only. Restocking with fresh grails.',
    price: 500,
    points: 250,
    image: '/images/machine-platinum.webp',
    poster: '/images/machine-idle.webp',
    video: '/video/idle.mp4',
    avgValue: 540,
    status: 'restocking',
    odds: ODDS,
  },
  {
    id: 'silver',
    name: 'Silver Claw',
    description: 'Graded slabs and sealed product, vaulted and tokenized on Beezie.',
    price: 100,
    points: 500,
    image: '/images/machine-silver.webp',
    poster: '/images/machine-idle.webp',
    video: '/video/idle.mp4',
    avgValue: 120,
    status: 'active',
    odds: ODDS,
  },
  {
    id: 'wildcard',
    name: 'Wildcard',
    description: 'Anything goes: cards, boxes, collectibles.',
    price: 30,
    points: 15,
    image: '/images/machine-wildcard.webp',
    poster: '/images/machine-idle.webp',
    video: '/video/idle.mp4',
    avgValue: 35,
    status: 'active',
    odds: ODDS,
  },
]

const jitter = (value: number) => Math.max(0, +(value + (Math.random() - 0.5) * 0.1).toFixed(2))

export function getMachines(): Machine[] {
  return MACHINES.map((machine) => ({
    ...machine,
    odds: machine.odds.map((odd) => ({ ...odd, pct: jitter(odd.pct) })),
  }))
}

const PULLERS = [
  'Lebnani',
  'kaito',
  'mira.eth',
  'slabking',
  'noor',
  'tj',
  'grail.hunter',
  'psa10only',
  'vaultboy',
  'aki',
]
const MAX_RECENT = 50

// Route handlers and the RSC page load this module as separate instances, so the feed lives on
// globalThis to stay one list per process. Newest first; resets with the server, fine for a mock.
type Feed = { pulls: Pull[]; seq: number; lastSyntheticAt: number }
const feed: Feed = ((globalThis as { __mockFeed?: Feed }).__mockFeed ??= {
  pulls: [],
  seq: 0,
  lastSyntheticAt: 0,
})
const makePull = (item: Item, user: string, ageMs = 0): Pull => ({
  id: `pull-${feed.seq++}`,
  item,
  user,
  at: new Date(Date.now() - ageMs).toISOString(),
})

if (!feed.pulls.length)
  feed.pulls = Array.from({ length: 24 }, (_, i) =>
    makePull(drawItem(FEED_ODDS), PULLERS[i % PULLERS.length], (i + 1) * 90_000),
  )

function pushPulls(pulls: Pull[]) {
  feed.pulls.unshift(...pulls)
  feed.pulls.length = Math.min(feed.pulls.length, MAX_RECENT)
}

export function recordPulls(items: Item[], user = 'You') {
  pushPulls(items.map((item) => makePull(item, user)))
}

// Surfaces one more pull from another user at most every SYNTHETIC_EVERY_MS, so a 10s poll shows
// a live feed without every extra client (or SSR render) inflating it.
export const SYNTHETIC_EVERY_MS = 10_000
export function getRecentPulls(now = Date.now()): Pull[] {
  if (now - feed.lastSyntheticAt >= SYNTHETIC_EVERY_MS) {
    feed.lastSyntheticAt = now
    pushPulls([makePull(drawItem(FEED_ODDS), pick(PULLERS))])
  }

  return [...feed.pulls]
}

/** Top items = the most valuable distinct items actually pulled (feed), newest first on ties. */
export function getTopItems(): Item[] {
  const seen = new Set<string>()

  return feed.pulls
    .map((pull) => pull.item)
    .filter((item) => !seen.has(item.id) && seen.add(item.id))
    .sort((a, b) => b.fmv - a.fmv)
    .slice(0, 12)
}

export function getWallet(): Wallet {
  return { beezie: 2500, external: 50 }
}

// Keyed by payment signature so a client that reloads mid-fulfilment gets the same items back
// instead of a second draw for one payment. Real backend: same rule, persisted.
// TODO: this map and `finished` grow forever; expire old entries if the mock runs for long.
const pullsBySignature: Map<string, PullResult> = ((
  globalThis as { __mockPulls?: Map<string, PullResult> }
).__mockPulls ??= new Map())

export const hasPull = (signature: string) => pullsBySignature.has(signature)

// TODO: index by pullId if this ever gets big.
export function getPull(pullId: string) {
  const pulls = [...pullsBySignature.values()]

  return pulls.find((result) => result.pullId === pullId)
}

export function createPull(machineId: string, quantity: number, signature: string): PullResult {
  const existing = pullsBySignature.get(signature)

  if (existing) return existing

  // TODO: random sort isn't a fair shuffle; use Fisher-Yates.
  const pool = [...ITEMS].sort(() => Math.random() - 0.5)
  const result: PullResult = {
    pullId: crypto.randomUUID(),
    items: Array.from({ length: quantity }, (_, i) => pool[i % pool.length]),
    expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
  }

  pullsBySignature.set(signature, result)

  return result
}

// Feed entry happens when the reveal is closed (finish), not at payment, so your items rise into the
// list while you're looking at it. Once per pullId; a reload-and-finish again is a no-op.
const finished: Set<string> = ((globalThis as { __mockFinished?: Set<string> }).__mockFinished ??=
  new Set())

export function finishPull(pullId: string): boolean {
  const pull = getPull(pullId)

  if (!pull || finished.has(pullId)) return false

  finished.add(pullId)
  recordPulls(pull.items)

  return true
}

export function applyPromo(code: string): PromoResult {
  return code.trim().toUpperCase() === 'RAFA10'
    ? { valid: true, code: 'RAFA10', discount: 0.1 }
    : { valid: false }
}
