import { beforeEach, describe, expect, it } from 'vitest'
import { clearPending, payWithWallet, readPending, savePending } from '@/services/checkout'
import type { PrepareStage } from '@/lib/types'

describe('payWithWallet', () => {
  it('external wallet goes signing → confirming; custodial skips the popup', async () => {
    const stages: PrepareStage[] = []
    const sig = await payWithWallet('external', (stage) => stages.push(stage))
    expect(stages).toEqual(['signing', 'confirming'])
    expect(sig).toMatch(/^sig-/)
    stages.length = 0
    await payWithWallet('beezie', (stage) => stages.push(stage))
    expect(stages).toEqual(['confirming'])
  }, 10_000)

  it('rejects with the abort reason when the popup is cancelled', async () => {
    const controller = new AbortController()
    const promise = payWithWallet('external', () => {}, controller.signal)
    controller.abort(new DOMException('Cancelled', 'AbortError'))
    await expect(promise).rejects.toMatchObject({ name: 'AbortError' })
  })
})

describe('pending pull storage', () => {
  beforeEach(clearPending)
  it('round-trips and ignores garbage', () => {
    expect(readPending()).toBeNull()
    const pending = { machineId: 'gold', qty: 2, paymentMethod: 'external' as const, signature: 'sig-1' }
    savePending(pending)
    expect(readPending()).toEqual(pending)
    localStorage.setItem('beezie.pendingPull', '{"nope":1}')
    expect(readPending()).toBeNull()
    clearPending()
    expect(readPending()).toBeNull()
  })
})
