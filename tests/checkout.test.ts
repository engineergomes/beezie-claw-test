import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearPending, payWithWallet, readPending, savePending } from '@/services/checkout'
import type { PrepareStage } from '@/lib/types'

describe('payWithWallet', () => {
  // TODO(test): Use Vitest fake timers instead of waiting through real checkout delays.
  // Add coordinator regressions for failed fulfillment/retry and concurrent start/resume without repaying.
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
  beforeEach(() => {
    clearPending()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    clearPending()
  })
  it('reports save failure and keeps the paid request available in memory', () => {
    const pending = { machineId: 'gold', qty: 2, paymentMethod: 'external' as const, signature: 'paid' }
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })
    expect(savePending(pending)).toBe(false)
    expect(readPending()).toEqual(pending)
    clearPending()
    expect(readPending()).toBeNull()
  })
  it('rejects incomplete, malformed and out-of-range pending requests', () => {
    const valid = { machineId: 'gold', qty: 2, paymentMethod: 'external', signature: 'sig-valid' }
    for (const invalid of [
      null,
      [],
      { signature: 'sig-1', machineId: 'gold' },
      ...[undefined, 0, 11, 1.5, '2'].map((qty) => ({ ...valid, qty })),
      ...[undefined, 'unknown'].map((paymentMethod) => ({ ...valid, paymentMethod })),
      { ...valid, signature: ' ' },
      { ...valid, machineId: '' },
    ]) {
      localStorage.setItem('beezie.pendingPull', JSON.stringify(invalid))
      expect(readPending()).toBeNull()
    }
  })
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
