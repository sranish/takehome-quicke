import { formatINR } from '@/domain/money'
import { DELIVERY_FEE } from '@/domain/pricing'
import type { Totals } from '@/domain/types'
import { useTotals } from '@/hooks/useTotals'
import { Manifest, ManifestRow, ManifestTotal } from '@/components/ui/Manifest'
import { Skeleton } from '@/components/ui/Skeleton'
import { VisuallyHidden } from '@/components/ui/VisuallyHidden'

type Snapshot = {
  totals: Totals
  couponCode: string | null
}

type PriceManifestProps = {
  compact?: boolean
  headingId?: string
  snapshot?: Snapshot
}

export function PriceManifest({ compact = false, headingId, snapshot }: PriceManifestProps) {
  if (snapshot) {
    return (
      <Breakdown
        totals={snapshot.totals}
        couponCode={snapshot.couponCode}
        pausedReason={null}
        placed
        compact={compact}
        headingId={headingId}
      />
    )
  }
  return <LiveManifest compact={compact} headingId={headingId} />
}

type LiveManifestProps = {
  compact: boolean
  headingId?: string
}

function LiveManifest({ compact, headingId }: LiveManifestProps) {
  const { status, totals, coupon, couponState } = useTotals()

  if (status === 'error') return null

  if (status === 'loading') {
    return (
      <div className="flex flex-col gap-3">
        <VisuallyHidden>Loading totals</VisuallyHidden>
        <Skeleton className="h-4" />
        <Skeleton className="h-4" />
        <Skeleton className="h-4" />
        <Skeleton className={compact ? 'mt-2 h-8' : 'mt-2 h-11'} />
      </div>
    )
  }

  const pausedReason = couponState?.status === 'unavailable' ? couponState.reason : null
  const savings =
    totals.totalSavings > 0 ? ` You save ${formatINR(totals.totalSavings)} on this order.` : ''
  const delivery =
    totals.freeDeliveryGap === 0
      ? ' Delivery free.'
      : ` Add ${formatINR(totals.freeDeliveryGap)} more for free delivery.`

  return (
    <>
      <Breakdown
        totals={totals}
        couponCode={coupon ? coupon.code : null}
        pausedReason={pausedReason}
        placed={false}
        compact={compact}
        headingId={headingId}
      />
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        Amount payable {formatINR(totals.payable)}.{savings}
        {delivery}
      </p>
    </>
  )
}

type BreakdownProps = {
  totals: Totals
  couponCode: string | null
  pausedReason: string | null
  placed: boolean
  compact: boolean
  headingId?: string
}

function Breakdown({
  totals,
  couponCode,
  pausedReason,
  placed,
  compact,
  headingId,
}: BreakdownProps) {
  const couponValue = pausedReason ? formatINR(0) : `−${formatINR(totals.couponDiscount)}`

  return (
    <div role={headingId ? 'group' : undefined} aria-labelledby={headingId}>
      <Manifest>
        <ManifestRow label="Total MRP" value={formatINR(totals.mrpTotal)} />
        {totals.productDiscount > 0 && (
          <ManifestRow label="Discount on MRP" value={`−${formatINR(totals.productDiscount)}`} />
        )}
        {couponCode && <ManifestRow label={`Coupon ${couponCode}`} value={couponValue} />}
        {couponCode && pausedReason && (
          <div className="-mt-2 text-[13px] text-ink-2">
            <dt className="sr-only">Coupon status</dt>
            <dd>Paused. {pausedReason}.</dd>
          </div>
        )}
        {totals.deliveryFee > 0 ? (
          <ManifestRow label="Delivery" value={formatINR(totals.deliveryFee)} />
        ) : (
          <ManifestRow
            label="Delivery"
            tone="strong"
            value={
              <>
                <s className="mr-2 font-normal text-ink-3">
                  <VisuallyHidden>Usually </VisuallyHidden>
                  {formatINR(DELIVERY_FEE)}
                </s>
                <VisuallyHidden>, now </VisuallyHidden>
                Free
              </>
            }
          />
        )}
        <ManifestTotal
          label={placed ? 'Order total' : 'Amount payable'}
          value={formatINR(totals.payable)}
          compact={compact}
        />
      </Manifest>
      {totals.totalSavings > 0 && (
        <p className={compact ? 'mt-3 text-[13px]' : 'mt-4 text-[14px]'}>
          {placed ? 'You saved ' : 'You save '}
          <mark className="bg-kapton px-1 font-semibold text-ink tabular-nums">
            {formatINR(totals.totalSavings)}
          </mark>{' '}
          on this order
        </p>
      )}
    </div>
  )
}
