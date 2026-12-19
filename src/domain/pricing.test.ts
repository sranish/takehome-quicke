import { describe, expect, it } from 'vitest'
import { makeCoupon, makeLines, makeProduct, NOW } from '@/domain/fixtures'
import { clampQty, computeTotals, DELIVERY_FEE, resolveLines } from './pricing'

describe('clampQty', () => {
  it('keeps quantities between 1 and 10', () => {
    expect(clampQty(0)).toBe(1)
    expect(clampQty(-4)).toBe(1)
    expect(clampQty(1)).toBe(1)
    expect(clampQty(10)).toBe(10)
    expect(clampQty(11)).toBe(10)
  })

  it('rounds fractions and rejects non-numbers', () => {
    expect(clampQty(2.6)).toBe(3)
    expect(clampQty(Number.NaN)).toBe(1)
    expect(clampQty(Number.POSITIVE_INFINITY)).toBe(1)
  })
})

describe('resolveLines', () => {
  const products = [makeProduct('a', 500), makeProduct('b', 1200)]

  it('joins each line with its product and variant and totals it', () => {
    const [line] = resolveLines([{ productId: 'b', variantId: 'l', qty: 3 }], products)
    expect(line.product.id).toBe('b')
    expect(line.variant.label).toBe('Large')
    expect(line.lineTotal).toBe(3600)
    expect(line.lineMrp).toBe(7200)
  })

  it('drops lines whose product or variant is unknown', () => {
    const lines = resolveLines(
      [
        { productId: 'gone', variantId: 's', qty: 1 },
        { productId: 'a', variantId: 'xxl', qty: 1 },
        { productId: 'a', variantId: 's', qty: 2 },
      ],
      products,
    )
    expect(lines).toHaveLength(1)
    expect(lines[0].line).toEqual({ productId: 'a', variantId: 's', qty: 2 })
  })
})

describe('computeTotals', () => {
  it('is all zeroes for an empty bag, with no delivery fee', () => {
    expect(computeTotals([], null, NOW)).toEqual({
      mrpTotal: 0,
      subtotal: 0,
      productDiscount: 0,
      couponDiscount: 0,
      deliveryFee: 0,
      freeDeliveryGap: 999,
      payable: 0,
      totalSavings: 0,
    })
  })

  it('adds up mrp, subtotal and product discount across lines', () => {
    const totals = computeTotals(makeLines([{ price: 300, qty: 2 }, { price: 150 }]), null, NOW)
    expect(totals.mrpTotal).toBe(1500)
    expect(totals.subtotal).toBe(750)
    expect(totals.productDiscount).toBe(750)
    expect(totals.totalSavings).toBe(750)
  })

  it('charges delivery at 998 and reports a gap of 1', () => {
    const totals = computeTotals(makeLines([{ price: 998 }]), null, NOW)
    expect(totals.deliveryFee).toBe(DELIVERY_FEE)
    expect(totals.freeDeliveryGap).toBe(1)
    expect(totals.payable).toBe(1047)
  })

  it('delivers free at exactly 999', () => {
    const totals = computeTotals(makeLines([{ price: 999 }]), null, NOW)
    expect(totals.deliveryFee).toBe(0)
    expect(totals.freeDeliveryGap).toBe(0)
    expect(totals.payable).toBe(999)
  })

  it('delivers free at 1000', () => {
    const totals = computeTotals(makeLines([{ price: 1000 }]), null, NOW)
    expect(totals.deliveryFee).toBe(0)
    expect(totals.freeDeliveryGap).toBe(0)
    expect(totals.payable).toBe(1000)
  })

  it('subtracts an available coupon and counts it as savings', () => {
    const coupon = makeCoupon({ kind: 'flat', value: 200, minOrder: 1000 })
    const totals = computeTotals(makeLines([{ price: 1500 }]), coupon, NOW)
    expect(totals.couponDiscount).toBe(200)
    expect(totals.payable).toBe(1300)
    expect(totals.totalSavings).toBe(1700)
  })

  it('keeps delivery free when a coupon takes the payable below the threshold', () => {
    const coupon = makeCoupon({ kind: 'flat', value: 300, minOrder: 999 })
    const totals = computeTotals(makeLines([{ price: 1000 }]), coupon, NOW)
    expect(totals.couponDiscount).toBe(300)
    expect(totals.deliveryFee).toBe(0)
    expect(totals.payable).toBe(700)
  })

  it('never lets a coupon exceed the subtotal', () => {
    const coupon = makeCoupon({ kind: 'flat', value: 500, minOrder: 100 })
    const totals = computeTotals(makeLines([{ price: 300 }]), coupon, NOW)
    expect(totals.couponDiscount).toBe(300)
    expect(totals.payable).toBe(DELIVERY_FEE)
  })

  it('keeps an ineligible coupon attached at zero value', () => {
    const coupon = makeCoupon({ kind: 'flat', value: 200, minOrder: 1499 })
    const totals = computeTotals(makeLines([{ price: 1259 }]), coupon, NOW)
    expect(totals.couponDiscount).toBe(0)
    expect(totals.payable).toBe(1259)
  })
})
