import { describe, expect, it } from 'vitest'
import { computeTotal, usd } from '@/lib/format'

describe('computeTotal', () => {
  it('multiplies price by quantity with no discount', () => {
    expect(computeTotal(500, 1)).toBe(500)
  })
  it('applies a discount', () => {
    expect(computeTotal(500, 3, 0.1)).toBe(1350)
  })
  it('rounds the result', () => {
    expect(computeTotal(30, 10, 0.1)).toBe(270)
  })
})

describe('usd', () => {
  it('formats with thousands separators', () => {
    expect(usd(14200)).toBe('$14,200')
  })
})
