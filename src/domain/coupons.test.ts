import { describe, expect, it } from 'vitest'
import { makeCoupon, makeLines, NOW } from '@/test/fixtures'
import type { Coupon, DetailedLine } from './types'
import { bestOf, evaluateCoupon, findCoupon, rankCoupons, validateCode } from './coupons'

const expired = new Date(2026, 11, 12, 23, 59).toISOString()

describe('evaluateCoupon', () => {
  it('gives a flat coupon its full value', () => {
    const coupon = makeCoupon({ kind: 'flat', value: 200, minOrder: 1499 })
    expect(evaluateCoupon(coupon, makeLines([{ price: 1499 }]), NOW)).toEqual({
      status: 'available',
      discount: 200,
    })
  })

  it('caps a flat coupon at the bag value', () => {
    const coupon = makeCoupon({ kind: 'flat', value: 200, minOrder: 100 })
    expect(evaluateCoupon(coupon, makeLines([{ price: 150 }]), NOW)).toEqual({
      status: 'available',
      discount: 150,
    })
  })

  it('rounds a percent coupon below its cap', () => {
    const coupon = makeCoupon({ kind: 'percent', value: 15, maxDiscount: 300, minOrder: 999 })
    expect(evaluateCoupon(coupon, makeLines([{ price: 1299 }]), NOW)).toEqual({
      status: 'available',
      discount: 195,
    })
  })

  it('stops a percent coupon at its cap', () => {
    const coupon = makeCoupon({ kind: 'percent', value: 15, maxDiscount: 300, minOrder: 999 })
    expect(evaluateCoupon(coupon, makeLines([{ price: 4000 }]), NOW)).toEqual({
      status: 'available',
      discount: 300,
    })
  })

  it('leaves a percent coupon uncapped when it has no cap', () => {
    const coupon = makeCoupon({ kind: 'percent', value: 10, minOrder: 500 })
    expect(evaluateCoupon(coupon, makeLines([{ price: 9000 }]), NOW)).toEqual({
      status: 'available',
      discount: 900,
    })
  })

  it('reports an expired coupon with its date', () => {
    const coupon = makeCoupon({ expiresAt: expired })
    expect(evaluateCoupon(coupon, makeLines([{ price: 5000 }]), NOW)).toEqual({
      status: 'unavailable',
      reason: 'Expired on 12 Dec',
    })
  })

  it('reports the shortfall below the minimum', () => {
    const coupon = makeCoupon({ minOrder: 1499 })
    expect(evaluateCoupon(coupon, makeLines([{ price: 1259 }]), NOW)).toEqual({
      status: 'unavailable',
      reason: 'Add ₹240 more to unlock',
      shortfall: 240,
    })
  })

  it('unlocks at exactly the minimum', () => {
    const coupon = makeCoupon({ minOrder: 1499 })
    expect(evaluateCoupon(coupon, makeLines([{ price: 1498 }]), NOW).status).toBe('unavailable')
    expect(evaluateCoupon(coupon, makeLines([{ price: 1499 }]), NOW).status).toBe('available')
  })

  it('rejects a restricted coupon when no line is in its category', () => {
    const coupon = makeCoupon({ categories: ['provisions'], minOrder: 299 })
    expect(evaluateCoupon(coupon, makeLines([{ price: 5000, category: 'hardware' }]), NOW)).toEqual(
      { status: 'unavailable', reason: 'Only on provisions' },
    )
  })

  it('measures a restricted coupon against eligible lines only', () => {
    const coupon = makeCoupon({
      kind: 'percent',
      value: 20,
      maxDiscount: 250,
      minOrder: 299,
      categories: ['provisions'],
    })
    const lines = makeLines([
      { price: 5000, category: 'hardware' },
      { price: 400, category: 'provisions' },
    ])
    expect(evaluateCoupon(coupon, lines, NOW)).toEqual({ status: 'available', discount: 80 })
  })

  it('reports the eligible shortfall for a restricted coupon', () => {
    const coupon = makeCoupon({ categories: ['provisions'], minOrder: 299 })
    const lines = makeLines([
      { price: 5000, category: 'hardware' },
      { price: 200, category: 'provisions' },
    ])
    expect(evaluateCoupon(coupon, lines, NOW)).toEqual({
      status: 'unavailable',
      reason: 'Add ₹99 more in provisions to unlock',
      shortfall: 99,
    })
  })
})

describe('rankCoupons and bestOf', () => {
  const flat200 = makeCoupon({ code: 'FLAT200', kind: 'flat', value: 200, minOrder: 1499 })
  const percent15 = makeCoupon({
    code: 'PCT15',
    kind: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 999,
  })
  const big = makeCoupon({ code: 'BIG500', kind: 'flat', value: 500, minOrder: 7999 })
  const old = makeCoupon({ code: 'OLD', expiresAt: expired })
  const all = [old, big, flat200, percent15]
  const bestCode = (coupons: Coupon[], lines: DetailedLine[]) =>
    bestOf(rankCoupons(coupons, lines, NOW))?.coupon.code ?? null

  it('picks the largest available discount', () => {
    expect(bestCode(all, makeLines([{ price: 1500 }]))).toBe('PCT15')
    expect(bestCode(all, makeLines([{ price: 1000 }]))).toBe('PCT15')
    expect(bestCode(all, makeLines([{ price: 8000 }]))).toBe('BIG500')
  })

  it('breaks a tie with the earliest expiry', () => {
    const later = makeCoupon({ code: 'LATER', expiresAt: new Date(2026, 11, 30).toISOString() })
    const sooner = makeCoupon({ code: 'SOONER', expiresAt: new Date(2026, 11, 22).toISOString() })
    expect(bestCode([later, sooner], makeLines([{ price: 2000 }]))).toBe('SOONER')
  })

  it('has no best coupon when nothing is available', () => {
    expect(bestCode(all, makeLines([{ price: 500 }]))).toBeNull()
    expect(bestCode(all, [])).toBeNull()
  })

  it('lists available coupons first, then the nearest to unlocking, then the rest', () => {
    const ranked = rankCoupons(all, makeLines([{ price: 1200 }]), NOW)
    expect(ranked.map((entry) => entry.coupon.code)).toEqual(['PCT15', 'FLAT200', 'BIG500', 'OLD'])
  })
})

describe('findCoupon', () => {
  const coupons = [makeCoupon({ code: 'SALVAGE200' })]

  it('finds a code regardless of case and spacing', () => {
    expect(findCoupon(' salvage200 ', coupons)?.code).toBe('SALVAGE200')
  })

  it('returns null for no code or an unknown code', () => {
    expect(findCoupon(null, coupons)).toBeNull()
    expect(findCoupon('NOPE', coupons)).toBeNull()
  })
})

describe('validateCode', () => {
  const coupons = [
    makeCoupon({ code: 'SALVAGE200', minOrder: 1499 }),
    makeCoupon({ code: 'DECAY250', expiresAt: expired }),
    makeCoupon({ code: 'FREEFALL', categories: ['provisions'], minOrder: 299 }),
  ]
  const lines = makeLines([{ price: 1259 }])

  it('asks for a code when the input is blank', () => {
    expect(validateCode('   ', coupons, lines, NOW)).toEqual({
      ok: false,
      message: 'Enter a coupon code.',
    })
  })

  it('names the unknown code in capitals', () => {
    expect(validateCode(' moon50 ', coupons, lines, NOW)).toEqual({
      ok: false,
      message: 'No coupon called MOON50. Check the spelling.',
    })
  })

  it('says when the coupon expired', () => {
    expect(validateCode('decay250', coupons, lines, NOW)).toEqual({
      ok: false,
      message: 'DECAY250 expired on 12 Dec.',
    })
  })

  it('says how much more the bag needs', () => {
    expect(validateCode('salvage200', coupons, lines, NOW)).toEqual({
      ok: false,
      message: 'SALVAGE200 needs ₹240 more in the bag.',
    })
  })

  it('says when nothing in the bag qualifies', () => {
    expect(validateCode('FREEFALL', coupons, lines, NOW)).toEqual({
      ok: false,
      message: 'FREEFALL works only on provisions. Nothing in the bag qualifies.',
    })
  })

  it('says how much more of the category is needed', () => {
    const mixed = makeLines([{ price: 1259 }, { price: 200, category: 'provisions' }])
    expect(validateCode('FREEFALL', coupons, mixed, NOW)).toEqual({
      ok: false,
      message: 'FREEFALL needs ₹99 more of provisions in the bag.',
    })
  })

  it('accepts a trimmed lower case code that applies', () => {
    const result = validateCode('  salvage200 ', coupons, makeLines([{ price: 1500 }]), NOW)
    expect(result).toEqual({ ok: true, coupon: coupons[0] })
  })
})
