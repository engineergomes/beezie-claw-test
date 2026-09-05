import { beforeEach, describe, expect, it } from 'vitest'
import { useClawStore } from '@/lib/store'

const pull = { pullId: 'p1', items: [], expiresAt: new Date().toISOString() }

describe('claw store', () => {
  beforeEach(() => useClawStore.getState().reset())

  it('clamps quantity to 1..10', () => {
    const store = useClawStore.getState()

    store.setQuantity(0)
    expect(useClawStore.getState().quantity).toBe(1)
    store.setQuantity(99)
    expect(useClawStore.getState().quantity).toBe(10)
    store.setQuantity(4)
    expect(useClawStore.getState().quantity).toBe(4)
  })

  it('walks flow idle → payment → preparing → video → reveal → idle', () => {
    const store = useClawStore.getState()

    expect(store.flow).toBe('idle')
    store.openPayment()
    expect(useClawStore.getState().flow).toBe('payment')
    store.startPreparing('signing')
    expect(useClawStore.getState()).toMatchObject({ flow: 'preparing', stage: 'signing' })
    store.cancelPreparing()
    expect(useClawStore.getState().flow).toBe('payment')
    store.startPreparing('confirming')
    store.setStage('fulfilling')
    store.cancelPreparing()
    expect(useClawStore.getState().flow).toBe('preparing') // no way back once paid
    store.startVideo(pull)
    expect(useClawStore.getState().flow).toBe('video')
    expect(useClawStore.getState().pull).toEqual(pull)
    store.showReveal()
    expect(useClawStore.getState().flow).toBe('reveal')
    store.reset()
    expect(useClawStore.getState().flow).toBe('idle')
    expect(useClawStore.getState().pull).toBeNull()
  })

  it('toggles and selects all', () => {
    const store = useClawStore.getState()

    store.toggleSelect('a')
    store.toggleSelect('b')
    store.toggleSelect('a')
    expect(useClawStore.getState().selected).toEqual(['b'])
    store.selectAll(['x', 'y'])
    expect(useClawStore.getState().selected).toEqual(['x', 'y'])
    store.clearSelection()
    expect(useClawStore.getState().selected).toEqual([])
  })

  it('reset keeps machine and payment method but clears quantity/promo', () => {
    const store = useClawStore.getState()

    store.setMachine('silver')
    store.setPaymentMethod('card')
    store.setQuantity(5)
    store.setPromo({ code: 'RAFA10', discount: 0.1 })
    store.reset()
    const next = useClawStore.getState()

    expect(next.machineId).toBe('silver')
    expect(next.paymentMethod).toBe('card')
    expect(next.quantity).toBe(1)
    expect(next.promo).toBeNull()
  })
})
