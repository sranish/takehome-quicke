import { describe, expect, it } from 'vitest'
import { savedAddresses } from '@/data/addresses'
import { makeCoupon, makeLines, NOW } from '@/domain/fixtures'
import { getDeliverySlots } from './delivery'
import { buildOrder, createOrderId } from './order'
import { computeTotals } from './pricing'

describe('createOrderId', () => {
  it('is KSL- followed by six capitals or digits', () => {
    for (let run = 0; run < 50; run += 1) {
      expect(createOrderId()).toMatch(/^KSL-[A-Z0-9]{6}$/)
    }
  })
})

describe('buildOrder', () => {
  const lines = makeLines([{ price: 1500, qty: 2 }])
  const coupon = makeCoupon({ code: 'SALVAGE200', value: 200, minOrder: 1499 })
  const [express] = getDeliverySlots(NOW)
  const base = {
    id: 'KSL-ABC123',
    lines,
    couponCode: 'SALVAGE200',
    methodLabel: 'Cash on delivery',
    address: savedAddresses[0],
    slot: express,
    now: NOW,
  }

  it('snapshots lines, totals and the landing time', () => {
    const totals = computeTotals(lines, coupon, NOW)
    const order = buildOrder({ ...base, totals })
    expect(order.id).toBe('KSL-ABC123')
    expect(order.placedAt).toBe(NOW.toISOString())
    expect(order.lines).toEqual([
      { productId: 'p0', lot: '014', name: 'Lot p0', variantLabel: 'Small', qty: 2, price: 1500 },
    ])
    expect(order.totals).toEqual(totals)
    expect(order.totals).not.toBe(totals)
    expect(order.couponCode).toBe('SALVAGE200')
    expect(order.etaDate).toBe(new Date(2026, 11, 19, 17, 5).toISOString())
  })

  it('records no coupon when the attached one contributed nothing', () => {
    const order = buildOrder({ ...base, totals: computeTotals(lines, null, NOW) })
    expect(order.couponCode).toBeNull()
  })
})
