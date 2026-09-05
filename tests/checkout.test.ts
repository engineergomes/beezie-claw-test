import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearPending, payWithWallet, readPending, savePending } from '@/services/checkout'
import type { PrepareStage } from '@/types'

describe('payWithWallet', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('external wallet goes signing → confirming; custodial skips the popup', async () => {
    const stages: PrepareStage[] = []
    const external = payWithWallet('external', (stage) => stages.push(stage))

    await vi.advanceTimersByTimeAsync(3500)
    expect(await external).toMatch(/^sig-/)
    expect(stages).toEqual(['signing', 'confirming'])
    stages.length = 0
    const custodial = payWithWallet('beezie', (stage) => stages.push(stage))

    await vi.advanceTimersByTimeAsync(800)
    await custodial
    expect(stages).toEqual(['confirming'])
  })

  it('rejects at once when the signal is already aborted', async () => {
    const controller = new AbortController()

    controller.abort(new DOMException('Cancelled', 'AbortError'))
    await expect(payWithWallet('external', () => {}, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    })
  })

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
    const pending = {
      machineId: 'gold',
      quantity: 2,
      paymentMethod: 'external' as const,
      signature: 'paid',
    }

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })
    expect(savePending(pending)).toBe(false)
    expect(readPending()).toEqual(pending)
    clearPending()
    expect(readPending()).toBeNull()
  })
  it('rejects incomplete, malformed and out-of-range pending requests', () => {
    const valid = {
      machineId: 'gold',
      quantity: 2,
      paymentMethod: 'external',
      signature: 'sig-valid',
    }

    for (const invalid of [
      null,
      [],
      { signature: 'sig-1', machineId: 'gold' },
      ...[undefined, 0, 11, 1.5, '2'].map((quantity) => ({ ...valid, quantity })),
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
    const pending = {
      machineId: 'gold',
      quantity: 2,
      paymentMethod: 'external' as const,
      signature: 'sig-1',
    }

    savePending(pending)
    expect(readPending()).toEqual(pending)
    localStorage.setItem('beezie.pendingPull', '{"nope":1}')
    expect(readPending()).toBeNull()
    clearPending()
    expect(readPending()).toBeNull()
  })
})
