import { useMemo } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { coupons } from '@/data/coupons'
import { rankCoupons } from '@/domain/coupons'
import { formatINR } from '@/domain/money'
import type { DetailedLine } from '@/domain/types'
import { useTotals } from '@/hooks/useTotals'
import { removeCoupon } from './bagActions'

function useBestOfferHint(lines: DetailedLine[]): string {
  return useMemo(() => {
    const top = rankCoupons(coupons, lines, new Date())[0]
    if (!top || top.evaluation.status !== 'available' || top.evaluation.discount === 0) {
      return 'Nothing unlocks at this bag value yet'
    }
    return `Best: ${formatINR(top.evaluation.discount)} off with ${top.coupon.code}`
  }, [lines])
}

export function CouponRow() {
  const { lines, coupon, couponState } = useTotals()
  const hint = useBestOfferHint(lines)

  if (!coupon || !couponState) {
    return (
      <Link
        to="/bag/coupons"
        className="flex min-h-16 items-center justify-between gap-4 border border-line bg-panel py-3 pr-3 pl-4 transition-colors duration-120 hover:bg-well"
      >
        <span>
          <span className="block font-semibold">Apply a coupon</span>
          <span className="mt-0.5 block text-[14px] text-ink-2 tabular-nums">{hint}</span>
        </span>
        <Icon name="chevron-right" className="shrink-0" />
      </Link>
    )
  }

  const active = couponState.status === 'available'

  return (
    <div>
      <div className="flex items-stretch border border-line bg-panel">
        <p
          className={
            active
              ? 'label-mono flex items-center border-r border-dashed border-line px-4 font-semibold'
              : 'label-mono flex items-center border-r border-dashed border-line px-4 text-ink-2 line-through'
          }
        >
          {coupon.code}
        </p>
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-4 pr-4 pl-4">
          <p className="py-3 text-[14px] tabular-nums">
            {active ? (
              <>
                Saves <span className="font-semibold">{formatINR(couponState.discount)}</span>
              </>
            ) : (
              `Paused. ${couponState.reason}.`
            )}
          </p>
          <Button
            variant="link"
            aria-label={`Remove coupon ${coupon.code}`}
            onClick={() => removeCoupon(coupon.code)}
          >
            Remove
          </Button>
        </div>
      </div>
      <Link
        to="/bag/coupons"
        className="mt-1 inline-flex min-h-11 items-center gap-1 text-[14px] font-medium underline decoration-1 underline-offset-4 hover:decoration-2"
      >
        Other coupons
        <Icon name="chevron-right" size={14} />
      </Link>
    </div>
  )
}
