import { describe, expect, it } from 'vitest'
import { POST as pull } from '@/app/api/pull/route'
import { POST as promo } from '@/app/api/promo/route'
import { GET as machines } from '@/app/api/machines/route'
import { ITEMS, rarityFor } from '@/lib/mock-data'

const post = (body: unknown) => new Request('http://x', { method: 'POST', body: JSON.stringify(body) })

describe('api', () => {
  it('GET /api/machines returns 4 machines', async () => {
    const data = await (await machines()).json()
    expect(data).toHaveLength(4)
  })
  it('POST /api/pull returns qty items', async () => {
    const res = await pull(post({ machineId: 'gold', qty: 3 }))
    const data = await res.json()
    expect(data.items).toHaveLength(3)
    expect(new Date(data.expiresAt).getTime()).toBeGreaterThan(Date.now())
  })
  it('POST /api/pull rejects qty outside 1..10', async () => {
    expect((await pull(post({ machineId: 'gold', qty: 0 }))).status).toBe(400)
    expect((await pull(post({ machineId: 'gold', qty: 11 }))).status).toBe(400)
  })
  it('POST /api/pull rejects unknown machineId', async () => {
    expect((await pull(post({ machineId: 'nope', qty: 3 }))).status).toBe(400)
  })
  it('POST /api/promo validates code', async () => {
    expect(await (await promo(post({ code: 'beezie10' }))).json()).toMatchObject({ valid: true, discount: 0.1 })
    expect(await (await promo(post({ code: 'nope' }))).json()).toEqual({ valid: false })
  })
  it('rarityFor derives rarity from odds bands', () => {
    expect(rarityFor(8001)).toBe('ultra-rare')
    expect(rarityFor(8000)).toBe('rare')
    expect(rarityFor(5000)).toBe('uncommon')
    expect(rarityFor(1500)).toBe('common')
    expect(rarityFor(500)).toBe('base')
  })
  it('every item has swapValue <= fmv and matches its derived rarity', () => {
    for (const item of ITEMS) {
      expect(item.swapValue).toBeLessThanOrEqual(item.fmv)
      expect(item.rarity).toBe(rarityFor(item.fmv))
    }
  })
})
