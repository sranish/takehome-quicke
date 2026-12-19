import { evaluateCoupon } from './coupons'
import type { BagLine, Coupon, DetailedLine, Product, Totals } from './types'

export const FREE_DELIVERY_THRESHOLD = 999
export const DELIVERY_FEE = 49
export const COD_LIMIT = 5000
export const MAX_QTY = 10

export function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 1
  return Math.min(MAX_QTY, Math.max(1, Math.round(qty)))
}

export function resolveLines(lines: BagLine[], products: Product[]): DetailedLine[] {
  const detailed: DetailedLine[] = []
  for (const line of lines) {
    const product = products.find((candidate) => candidate.id === line.productId)
    const variant = product?.variants.find((candidate) => candidate.id === line.variantId)
    if (product && variant) {
      detailed.push({
        line,
        product,
        variant,
        lineTotal: product.price * line.qty,
        lineMrp: product.mrp * line.qty,
      })
    }
  }
  return detailed
}

export function computeTotals(lines: DetailedLine[], coupon: Coupon | null, now: Date): Totals {
  const mrpTotal = lines.reduce((sum, line) => sum + line.lineMrp, 0)
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const productDiscount = mrpTotal - subtotal
  const evaluation = coupon ? evaluateCoupon(coupon, lines, now) : null
  const couponDiscount = evaluation?.status === 'available' ? evaluation.discount : 0
  const isEmpty = lines.length === 0
  const deliveryFee = isEmpty || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE

  return {
    mrpTotal,
    subtotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    freeDeliveryGap: Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal),
    payable: subtotal - couponDiscount + deliveryFee,
    totalSavings: productDiscount + couponDiscount,
  }
}
