import { beforeEach, describe, expect, it } from 'vitest'
import { useClawStore } from '@/lib/store'

const pull = { pullId: 'p1', items: [], expiresAt: new Date().toISOString() }

describe('claw store', () => {
  beforeEach(() => useClawStore.getState().reset())

  it('clamps qty to 1..10', () => {
    const s = useClawStore.getState()
    s.setQty(0); expect(useClawStore.getState().qty).toBe(1)
    s.setQty(99); expect(useClawStore.getState().qty).toBe(10)
    s.setQty(4); expect(useClawStore.getState().qty).toBe(4)
  })

  it('walks flow idle → payment → video → reveal → idle', () => {
    const s = useClawStore.getState()
    expect(s.flow).toBe('idle')
    s.openPayment(); expect(useClawStore.getState().flow).toBe('payment')
    s.startVideo(pull); expect(useClawStore.getState().flow).toBe('video')
    expect(useClawStore.getState().pull).toEqual(pull)
    s.showReveal(); expect(useClawStore.getState().flow).toBe('reveal')
    s.reset(); expect(useClawStore.getState().flow).toBe('idle')
    expect(useClawStore.getState().pull).toBeNull()
  })

  it('toggles and selects all', () => {
    const s = useClawStore.getState()
    s.toggleSelect('a'); s.toggleSelect('b'); s.toggleSelect('a')
    expect(useClawStore.getState().selected).toEqual(['b'])
    s.selectAll(['x', 'y']); expect(useClawStore.getState().selected).toEqual(['x', 'y'])
    s.clearSelection(); expect(useClawStore.getState().selected).toEqual([])
  })

  it('reset keeps machine and payment method but clears qty/promo', () => {
    const s = useClawStore.getState()
    s.setMachine('silver'); s.setPaymentMethod('card'); s.setQty(5); s.setPromo({ code: 'BEEZIE10', discount: 0.1 })
    s.reset()
    const n = useClawStore.getState()
    expect(n.machineId).toBe('silver'); expect(n.paymentMethod).toBe('card')
    expect(n.qty).toBe(1); expect(n.promo).toBeNull()
  })
})
