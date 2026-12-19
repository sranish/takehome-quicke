import { describe, expect, it } from 'vitest'
import { isExpired } from '@/domain/coupons'
import { coupons } from './coupons'

describe('mock coupons', () => {
  const now = new Date()

  it('have unique upper case codes', () => {
    const codes = coupons.map((coupon) => coupon.code)
    expect(new Set(codes).size).toBe(codes.length)
    expect(codes.every((code) => code === code.toUpperCase())).toBe(true)
  })

  it('include exactly one expired coupon so that state can be shown', () => {
    expect(coupons.filter((coupon) => isExpired(coupon, now)).map((c) => c.code)).toEqual([
      'DECAY250',
    ])
  })

  it('cap every percent coupon', () => {
    const percent = coupons.filter((coupon) => coupon.kind === 'percent')
    expect(percent.every((coupon) => coupon.maxDiscount !== undefined)).toBe(true)
  })
})
