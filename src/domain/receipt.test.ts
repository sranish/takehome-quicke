import { describe, expect, it } from 'vitest'
import { savedAddresses } from '@/data/addresses'
import { makeCoupon, makeLines, NOW } from '@/domain/fixtures'
import { getDeliverySlots } from './delivery'
import { buildOrder } from './order'
import { computeTotals } from './pricing'
import {
  addressLines,
  buildReceiptText,
  isCashOnDelivery,
  landingWindow,
  orderItemCount,
  orderLineTotal,
  orderSummary,
  receiptFileName,
} from './receipt'

const lines = makeLines([{ price: 1500, qty: 2 }, { price: 249 }])
const coupon = makeCoupon({ code: 'SALVAGE200', value: 200, minOrder: 1499 })
const [express, tomorrowMorning] = getDeliverySlots(NOW)

function makeOrder(overrides: Partial<Parameters<typeof buildOrder>[0]> = {}) {
  return buildOrder({
    id: 'KSL-ABC123',
    lines,
    totals: computeTotals(lines, coupon, NOW),
    couponCode: 'SALVAGE200',
    methodLabel: 'UPI, ira@ybl',
    address: savedAddresses[0],
    slot: express,
    now: NOW,
    ...overrides,
  })
}

describe('order line helpers', () => {
  it('multiplies price by quantity for a line total', () => {
    expect(orderLineTotal(makeOrder().lines[0])).toBe(3000)
  })

  it('counts units, not lines', () => {
    expect(orderItemCount(makeOrder())).toBe(3)
  })

  it('spots cash on delivery from the method label', () => {
    expect(isCashOnDelivery(makeOrder())).toBe(false)
    expect(isCashOnDelivery(makeOrder({ methodLabel: 'Cash on delivery' }))).toBe(true)
  })
})

describe('landingWindow', () => {
  it('says today for an express order seen on the same day', () => {
    expect(landingWindow(makeOrder(), NOW)).toEqual({
      headline: 'Lands by 5:05 pm today',
      detail: 'Express, 60 minutes',
    })
  })

  it('names the day once the express order is seen on a later day', () => {
    const nextDay = new Date(2026, 11, 20, 9, 0)
    expect(landingWindow(makeOrder(), nextDay).headline).toBe('Lands by 5:05 pm Sat, 19 Dec')
  })

  it('does not say today when express crosses midnight', () => {
    const lateNight = new Date(2026, 11, 19, 23, 30)
    const order = makeOrder({ now: lateNight })
    expect(landingWindow(order, lateNight).headline).toBe('Lands by 12:30 am Sun, 20 Dec')
  })

  it('gives the date and the hours for a scheduled window', () => {
    expect(landingWindow(makeOrder({ slot: tomorrowMorning }), NOW)).toEqual({
      headline: 'Lands Sun, 20 Dec',
      detail: '9 am to 12 pm',
    })
  })
})

describe('addressLines', () => {
  it('drops an empty second line', () => {
    const address = { ...savedAddresses[0], line2: '' }
    expect(addressLines(address)).toEqual([
      'Ira Venkataraman (Home)',
      '14, Lakeview Residency',
      'Bengaluru, Karnataka 560038',
      'Phone +91 98450 12736',
    ])
  })
})

describe('orderSummary', () => {
  it('fits the order into one line without the payment details', () => {
    expect(orderSummary(makeOrder())).toBe(
      'Kessler order KSL-ABC123. 3 items, ₹3,049. Lands by 5:05 pm, Sat, 19 Dec.',
    )
  })
})

describe('buildReceiptText', () => {
  it('names the file after the order', () => {
    expect(receiptFileName(makeOrder())).toBe('kessler-KSL-ABC123.txt')
  })

  it('carries the same totals as the order snapshot', () => {
    const text = buildReceiptText(makeOrder())
    expect(text).toContain('Total MRP ............................. ₹6,498')
    expect(text).toContain('Discount on MRP ...................... −₹3,249')
    expect(text).toContain('Coupon SALVAGE200 ...................... −₹200')
    expect(text).toContain('Delivery ................................ Free')
    expect(text).toContain('ORDER TOTAL ........................... ₹3,049')
    expect(text).toContain('You saved ₹3,449 on this order')
  })

  it('keeps every dotted row the same width', () => {
    const rows = buildReceiptText(makeOrder())
      .split('\n')
      .filter((line) => line.includes('...'))
    expect(rows.length).toBeGreaterThan(8)
    for (const line of rows) {
      expect(line).toHaveLength(46)
    }
  })

  it('lists each lot with its variant, quantity and line total', () => {
    const text = buildReceiptText(makeOrder())
    expect(text).toContain('014  Lot p0')
    expect(text).toContain('         Small x 2 .................... ₹3,000')
  })

  it('shows the delivery fee and leaves out rows that do not apply', () => {
    const small = makeLines([{ price: 249 }])
    const text = buildReceiptText(
      makeOrder({ lines: small, totals: computeTotals(small, null, NOW), couponCode: null }),
    )
    expect(text).toContain('Delivery ................................. ₹49')
    expect(text).not.toContain('Coupon')
  })

  it('marks a cash order as due, not paid', () => {
    const text = buildReceiptText(makeOrder({ methodLabel: 'Cash on delivery' }))
    expect(text).toContain('Status .......................... ORDER PLACED')
    expect(text).toContain('DUE ON DELIVERY ....................... ₹3,049')
    expect(text).not.toContain('PAID')
  })
})
