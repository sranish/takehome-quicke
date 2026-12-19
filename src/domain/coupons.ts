import { formatDayMonth } from './delivery'
import { formatINR } from './money'
import type { CodeValidation, Coupon, CouponEvaluation, DetailedLine, RankedCoupon } from './types'

export function normaliseCode(input: string): string {
  return input.trim().toUpperCase()
}

export function findCoupon(code: string | null, coupons: Coupon[]): Coupon | null {
  if (!code) return null
  return coupons.find((coupon) => coupon.code === normaliseCode(code)) ?? null
}

export function isExpired(coupon: Coupon, now: Date): boolean {
  return now.getTime() > new Date(coupon.expiresAt).getTime()
}

function eligibleBase(coupon: Coupon, lines: DetailedLine[]): number {
  const categories = coupon.categories
  const eligible = categories
    ? lines.filter((line) => categories.includes(line.product.category))
    : lines
  return eligible.reduce((sum, line) => sum + line.lineTotal, 0)
}

function discountFor(coupon: Coupon, base: number): number {
  const raw =
    coupon.kind === 'flat'
      ? coupon.value
      : Math.min(Math.round((base * coupon.value) / 100), coupon.maxDiscount ?? Infinity)
  return Math.min(raw, base)
}

export function evaluateCoupon(coupon: Coupon, lines: DetailedLine[], now: Date): CouponEvaluation {
  if (isExpired(coupon, now)) {
    return {
      status: 'unavailable',
      reason: `Expired on ${formatDayMonth(new Date(coupon.expiresAt))}`,
    }
  }

  const base = eligibleBase(coupon, lines)

  if (coupon.categories && base === 0) {
    return { status: 'unavailable', reason: `Only on ${coupon.categories.join(' and ')}` }
  }

  if (base < coupon.minOrder) {
    const shortfall = coupon.minOrder - base
    const where = coupon.categories ? ` in ${coupon.categories.join(' and ')}` : ''
    return {
      status: 'unavailable',
      reason: `Add ${formatINR(shortfall)} more${where} to unlock`,
      shortfall,
    }
  }

  return { status: 'available', discount: discountFor(coupon, base) }
}

function compareRanked(a: RankedCoupon, b: RankedCoupon): number {
  const first = a.evaluation
  const second = b.evaluation
  if (first.status === 'available' && second.status === 'available') {
    const byDiscount = second.discount - first.discount
    if (byDiscount !== 0) return byDiscount
    return new Date(a.coupon.expiresAt).getTime() - new Date(b.coupon.expiresAt).getTime()
  }
  if (first.status === 'available') return -1
  if (second.status === 'available') return 1
  const farthest = Number.MAX_SAFE_INTEGER
  return (first.shortfall ?? farthest) - (second.shortfall ?? farthest)
}

export function rankCoupons(coupons: Coupon[], lines: DetailedLine[], now: Date): RankedCoupon[] {
  return coupons
    .map((coupon) => ({ coupon, evaluation: evaluateCoupon(coupon, lines, now) }))
    .sort(compareRanked)
}

export function bestOf(ranked: RankedCoupon[]): { coupon: Coupon; discount: number } | null {
  const top = ranked[0]
  if (!top || top.evaluation.status !== 'available' || top.evaluation.discount === 0) return null
  return { coupon: top.coupon, discount: top.evaluation.discount }
}

export function validateCode(
  input: string,
  coupons: Coupon[],
  lines: DetailedLine[],
  now: Date,
): CodeValidation {
  const code = normaliseCode(input)
  if (code === '') {
    return { ok: false, message: 'Enter a coupon code.' }
  }

  const coupon = findCoupon(code, coupons)
  if (!coupon) {
    return { ok: false, message: `No coupon called ${code}. Check the spelling.` }
  }

  const evaluation = evaluateCoupon(coupon, lines, now)
  if (evaluation.status === 'available') {
    return { ok: true, coupon }
  }

  if (isExpired(coupon, now)) {
    return {
      ok: false,
      message: `${code} expired on ${formatDayMonth(new Date(coupon.expiresAt))}.`,
    }
  }

  if (evaluation.shortfall !== undefined) {
    const where = coupon.categories ? ` of ${coupon.categories.join(' and ')}` : ''
    return {
      ok: false,
      message: `${code} needs ${formatINR(evaluation.shortfall)} more${where} in the bag.`,
    }
  }

  return {
    ok: false,
    message: `${code} works only on ${coupon.categories?.join(' and ')}. Nothing in the bag qualifies.`,
  }
}
