import { useMemo } from 'react'
import { coupons } from '@/data/coupons'
import { evaluateCoupon, findCoupon } from '@/domain/coupons'
import { computeTotals, resolveLines } from '@/domain/pricing'
import { useBag } from '@/store/bag'
import { useProducts } from './useProducts'

export function useTotals() {
  const { status, products } = useProducts()
  const bagLines = useBag((state) => state.lines)
  const couponCode = useBag((state) => state.couponCode)

  return useMemo(() => {
    const now = new Date()
    const lines = resolveLines(bagLines, products)
    const coupon = findCoupon(couponCode, coupons)
    return {
      status,
      lines,
      totals: computeTotals(lines, coupon, now),
      coupon,
      couponState: coupon ? evaluateCoupon(coupon, lines, now) : null,
    }
  }, [status, products, bagLines, couponCode])
}
