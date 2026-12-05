import { describe, it, expect } from 'vitest'
import { formatVND, calcShipping, SHIPPING_THRESHOLD, SHIPPING_FEE } from '../src/utils'

describe('formatVND', () => {
  it('formats zero', () => {
    expect(formatVND(0)).toContain('₫')
  })
  it('formats 190000', () => {
    expect(formatVND(190_000)).toContain('₫')
  })
  it('formats 14900000', () => {
    const result = formatVND(14_900_000)
    expect(result).toContain('₫')
    expect(result).toContain('14')
  })
})

describe('calcShipping', () => {
  it('free at threshold', () => {
    expect(calcShipping(SHIPPING_THRESHOLD)).toBe(0)
  })
  it('free above threshold', () => {
    expect(calcShipping(1_000_000)).toBe(0)
  })
  it('charges below threshold', () => {
    expect(calcShipping(499_999)).toBe(SHIPPING_FEE)
  })
  it('charges for zero subtotal', () => {
    expect(calcShipping(0)).toBe(SHIPPING_FEE)
  })
  it('charges 30000 for single accessory', () => {
    expect(calcShipping(190_000)).toBe(30_000)
  })
})
