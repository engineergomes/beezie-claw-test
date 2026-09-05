import { describe, expect, it, vi } from 'vitest'
import { Rarity } from '@/types'
import { NextResponse } from 'next/server'
import { POST as pull } from '@/app/api/pull/route'
import { POST as finish } from '@/app/api/pull/finish/route'
import { POST as promo } from '@/app/api/promo/route'
import { POST as swap } from '@/app/api/swap/route'
import { GET as machines } from '@/app/api/machines/route'
import { GET as recent } from '@/app/api/pulls/recent/route'
import { GET as topItems } from '@/app/api/items/top/route'
import { GET as wallet } from '@/app/api/wallet/route'
import {
  createPull,
  drawItem,
  getRecentPulls,
  ITEMS,
  rarityFor,
  SYNTHETIC_EVERY_MS,
} from '@/lib/mock-data'

const post = (body: object) =>
  new Request('http://x', {
    method: 'POST',
    body: JSON.stringify({ signature: `sig-${Math.random()}`, ...body }),
  })

describe('api', () => {
  it.each([
    ['GET /api/machines', () => machines(), 'load machines'],
    ['GET /api/wallet', () => wallet(), 'load wallet'],
    ['GET /api/items/top', () => topItems(), 'load top items'],
    ['GET /api/pulls/recent', () => recent(), 'load recent pulls'],
    ['POST /api/promo', () => promo(post({ code: 'RAFA10' })), 'apply promo'],
    ['POST /api/pull', () => pull(post({ machineId: 'gold', quantity: 1 })), 'create pull'],
    [
      'POST /api/swap',
      () => {
        const result = createPull('gold', 1, crypto.randomUUID())

        return swap(post({ pullId: result.pullId, itemIds: [result.items[0].id] }))
      },
      'swap items',
    ],
    ['POST /api/pull/finish', () => finish(post({ pullId: 'p1' })), 'finish pull'],
  ] as const)(
    '%s logs unexpected errors and returns a safe JSON 500',
    async (_route, handler, operation) => {
      const failure = new Error('Internal serialization details must not reach the client')
      const log = vi.spyOn(console, 'error').mockImplementation(() => {})
      const json = vi.spyOn(NextResponse, 'json').mockImplementationOnce(() => {
        throw failure
      })

      try {
        const response = await handler()

        expect(response.status).toBe(500)
        expect(response.headers.get('content-type')).toContain('application/json')
        expect(await response.json()).toEqual({ error: `Could not ${operation}` })
        expect(log).toHaveBeenCalledExactlyOnceWith(`Failed to ${operation}`, failure)
      } finally {
        json.mockRestore()
        log.mockRestore()
      }
    },
  )
  it('rejects non-object and malformed JSON in all POST routes', async () => {
    for (const handler of [pull, promo, swap, finish]) {
      for (const body of ['null', '[]', '1', 'true', '"text"', '{']) {
        const response = await handler(new Request('http://x', { method: 'POST', body }))

        expect(response.status).toBe(400)
      }
    }
  })
  it('credits only the selected items belonging to the recorded pull', async () => {
    const result = createPull('gold', 3, crypto.randomUUID())
    const chosen = result.items.slice(0, 2)
    const response = await swap(
      post({ pullId: result.pullId, itemIds: chosen.map((item) => item.id) }),
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      ok: true,
      credited: chosen.reduce((sum, item) => sum + item.swapValue, 0),
    })
  })
  it('rejects unknown pulls, missing selections, duplicates and items outside the pull', async () => {
    const result = createPull('gold', 2, crypto.randomUUID())
    const own = result.items[0].id
    const outside = ITEMS.find((item) => !result.items.some((drawn) => drawn.id === item.id))!.id

    for (const body of [
      {},
      { itemIds: [own] },
      { pullId: 'unknown', itemIds: [own] },
      { pullId: 123, itemIds: [own] },
      ...[
        undefined,
        null,
        own,
        [],
        [own, own],
        [outside],
        [own, outside],
        ['unknown'],
        [123],
        [{}],
      ].map((itemIds) => ({
        pullId: result.pullId,
        itemIds,
      })),
    ]) {
      const response = await swap(post(body))

      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({ error: 'invalid request' })
    }
  })
  it('separate payments in the same millisecond get independently finishable pulls', async () => {
    const now = vi.spyOn(Date, 'now').mockReturnValue(1_800_000_000_000)

    try {
      const first = await (await pull(post({ machineId: 'gold', quantity: 1 }))).json()
      const second = await (await pull(post({ machineId: 'gold', quantity: 1 }))).json()

      expect(first.pullId).not.toBe(second.pullId)
      expect((await (await finish(post({ pullId: first.pullId }))).json()).recorded).toBe(true)
      expect((await (await finish(post({ pullId: second.pullId }))).json()).recorded).toBe(true)
    } finally {
      now.mockRestore()
    }
  })
  it('GET /api/machines returns 4 machines', async () => {
    const data = await (await machines()).json()

    expect(data).toHaveLength(4)
  })
  it('POST /api/pull returns quantity items', async () => {
    const res = await pull(post({ machineId: 'gold', quantity: 3 }))
    const data = await res.json()

    expect(data.items).toHaveLength(3)
    expect(new Date(data.expiresAt).getTime()).toBeGreaterThan(Date.now())
  })
  it('recent feed adds one synthetic pull per interval, newest first, capped at 50', () => {
    const t0 = Date.now() + SYNTHETIC_EVERY_MS
    const first = getRecentPulls(t0)

    expect(getRecentPulls(t0 + 1)).toHaveLength(first.length)
    const later = getRecentPulls(t0 + SYNTHETIC_EVERY_MS)

    expect(later).toHaveLength(first.length + 1)
    expect(later[1].id).toBe(first[0].id)

    for (let i = 2; i < 40; i++) getRecentPulls(t0 + i * SYNTHETIC_EVERY_MS)

    expect(getRecentPulls(t0 + 41 * SYNTHETIC_EVERY_MS).length).toBeLessThanOrEqual(50)
  })
  it('POST /api/pull/finish records the pull in the recent feed as You, once', async () => {
    const { pullId, items } = await (await pull(post({ machineId: 'gold', quantity: 2 }))).json()
    const before = (await (await recent()).json()).filter(
      (p: { user: string }) => p.user === 'You',
    ).length

    expect((await (await finish(post({ pullId }))).json()).recorded).toBe(true)
    expect((await (await finish(post({ pullId }))).json()).recorded).toBe(false)
    const mine = (await (await recent()).json()).filter((p: { user: string }) => p.user === 'You')

    expect(mine.length - before).toBe(2)
    expect(
      mine.slice(0, 2).map((p: { user: string; item: { id: string } }) => [p.user, p.item.id]),
    ).toEqual(items.map((item: { id: string }) => ['You', item.id]))
  })
  it('POST /api/pull rejects quantity outside 1..10', async () => {
    expect((await pull(post({ machineId: 'gold', quantity: 0 }))).status).toBe(400)
    expect((await pull(post({ machineId: 'gold', quantity: 11 }))).status).toBe(400)
  })
  it('POST /api/pull rejects unknown machineId', async () => {
    expect((await pull(post({ machineId: 'nope', quantity: 3 }))).status).toBe(400)
  })
  it('POST /api/promo validates code', async () => {
    expect(await (await promo(post({ code: 'rafa10' }))).json()).toMatchObject({
      valid: true,
      discount: 0.1,
    })
    expect(await (await promo(post({ code: 'nope' }))).json()).toEqual({
      valid: false,
    })

    for (const body of [{}, { code: 123 }, { code: null }])
      expect((await promo(post(body))).status).toBe(400)
  })
  it('rarityFor derives rarity from odds bands', () => {
    expect(rarityFor(8001)).toBe(Rarity.UltraRare)
    expect(rarityFor(8000)).toBe(Rarity.Rare)
    expect(rarityFor(5000)).toBe(Rarity.Uncommon)
    expect(rarityFor(1500)).toBe(Rarity.Common)
    expect(rarityFor(500)).toBe(Rarity.Base)
  })
  it('every item has swapValue <= fmv and matches its derived rarity', () => {
    for (const item of ITEMS) {
      expect(item.swapValue).toBeLessThanOrEqual(item.fmv)
      expect(item.rarity).toBe(rarityFor(item.fmv))
    }
  })

  it('drawItem rolls rarity by the odds table', () => {
    expect(drawItem(undefined, 0.1).rarity).toBe(Rarity.UltraRare)
    expect(drawItem(undefined, 1).rarity).toBe(Rarity.Rare)
    expect(drawItem(undefined, 3).rarity).toBe(Rarity.Uncommon)
    expect(drawItem(undefined, 10).rarity).toBe(Rarity.Common)
    expect(drawItem(undefined, 99.9).rarity).toBe(Rarity.Base)
  })
})
