import { formatINR } from '@/domain/money'
import type { Coupon } from '@/domain/types'

function daysFromNow(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(23, 59, 59, 999)
  return date.toISOString()
}

const ONE_PER_ORDER = 'One coupon per order.'
const NOT_ON_DELIVERY = 'Does not reduce the delivery fee.'

export const coupons: Coupon[] = [
  {
    code: 'SALVAGE200',
    title: `${formatINR(200)} off`,
    description: `On bags of ${formatINR(1499)} or more.`,
    terms: [`Bag value of ${formatINR(1499)} before delivery.`, ONE_PER_ORDER, NOT_ON_DELIVERY],
    kind: 'flat',
    value: 200,
    minOrder: 1499,
    expiresAt: daysFromNow(12),
  },
  {
    code: 'REENTRY15',
    title: `15% off, up to ${formatINR(300)}`,
    description: `On bags of ${formatINR(999)} or more.`,
    terms: [
      `Bag value of ${formatINR(999)} before delivery.`,
      `Discount stops at ${formatINR(300)}.`,
      ONE_PER_ORDER,
    ],
    kind: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 999,
    expiresAt: daysFromNow(5),
  },
  {
    code: 'ORBIT10',
    title: `10% off, up to ${formatINR(150)}`,
    description: `On bags of ${formatINR(499)} or more.`,
    terms: [
      `Bag value of ${formatINR(499)} before delivery.`,
      `Discount stops at ${formatINR(150)}.`,
      ONE_PER_ORDER,
    ],
    kind: 'percent',
    value: 10,
    maxDiscount: 150,
    minOrder: 499,
    expiresAt: daysFromNow(30),
  },
  {
    code: 'FIRSTLOT',
    title: `${formatINR(100)} off`,
    description: `For a first lot. Bags of ${formatINR(399)} or more.`,
    terms: [`Bag value of ${formatINR(399)} before delivery.`, ONE_PER_ORDER, NOT_ON_DELIVERY],
    kind: 'flat',
    value: 100,
    minOrder: 399,
    expiresAt: daysFromNow(60),
  },
  {
    code: 'HEATSHIELD',
    title: `12% off, up to ${formatINR(450)}`,
    description: `On bags of ${formatINR(3999)} or more.`,
    terms: [
      `Bag value of ${formatINR(3999)} before delivery.`,
      `Discount stops at ${formatINR(450)}.`,
      ONE_PER_ORDER,
    ],
    kind: 'percent',
    value: 12,
    maxDiscount: 450,
    minOrder: 3999,
    expiresAt: daysFromNow(16),
  },
  {
    code: 'DEBRIS500',
    title: `${formatINR(500)} off`,
    description: `For heavy recoveries. Bags of ${formatINR(7999)} or more.`,
    terms: [`Bag value of ${formatINR(7999)} before delivery.`, ONE_PER_ORDER, NOT_ON_DELIVERY],
    kind: 'flat',
    value: 500,
    minOrder: 7999,
    expiresAt: daysFromNow(20),
  },
  {
    code: 'FREEFALL',
    title: `20% off provisions, up to ${formatINR(250)}`,
    description: `Provisions only. ${formatINR(299)} or more of them.`,
    terms: [
      'Counts provisions lots only. Other lots are ignored.',
      `Provisions worth ${formatINR(299)} before delivery.`,
      `Discount stops at ${formatINR(250)}.`,
      ONE_PER_ORDER,
    ],
    kind: 'percent',
    value: 20,
    maxDiscount: 250,
    minOrder: 299,
    expiresAt: daysFromNow(9),
    categories: ['provisions'],
  },
  {
    code: 'DECAY250',
    title: `${formatINR(250)} off`,
    description: `On bags of ${formatINR(1999)} or more.`,
    terms: [`Bag value of ${formatINR(1999)} before delivery.`, ONE_PER_ORDER, NOT_ON_DELIVERY],
    kind: 'flat',
    value: 250,
    minOrder: 1999,
    expiresAt: daysFromNow(-7),
  },
]
