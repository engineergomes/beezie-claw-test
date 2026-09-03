import { describe, expect, it } from 'vitest'
import { POST as pull } from '@/app/api/pull/route'
import { POST as promo } from '@/app/api/promo/route'
import { GET as machines } from '@/app/api/machines/route'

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
  it('POST /api/promo validates code', async () => {
    expect(await (await promo(post({ code: 'beezie10' }))).json()).toMatchObject({ valid: true, discount: 0.1 })
    expect(await (await promo(post({ code: 'nope' }))).json()).toEqual({ valid: false })
  })
})
