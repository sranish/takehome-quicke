import { describe, expect, it } from 'vitest'
import { discountPercent, formatINR } from './money'

describe('formatINR', () => {
  it('uses Indian digit grouping with no decimals', () => {
    expect(formatINR(0)).toBe('₹0')
    expect(formatINR(49)).toBe('₹49')
    expect(formatINR(1299)).toBe('₹1,299')
    expect(formatINR(12499)).toBe('₹12,499')
    expect(formatINR(124999)).toBe('₹1,24,999')
    expect(formatINR(12345678)).toBe('₹1,23,45,678')
  })
})

describe('discountPercent', () => {
  it('rounds to the nearest whole percent', () => {
    expect(discountPercent(1000, 680)).toBe(32)
    expect(discountPercent(2999, 1999)).toBe(33)
    expect(discountPercent(999, 666)).toBe(33)
    expect(discountPercent(3, 2)).toBe(33)
    expect(discountPercent(8, 7)).toBe(13)
  })

  it('is zero when there is no markdown', () => {
    expect(discountPercent(500, 500)).toBe(0)
  })

  it('is zero when the mrp is missing', () => {
    expect(discountPercent(0, 0)).toBe(0)
  })
})
