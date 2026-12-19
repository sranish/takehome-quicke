import { formatINR } from '@/domain/money'
import { FREE_DELIVERY_THRESHOLD } from '@/domain/pricing'
import { useTotals } from '@/hooks/useTotals'
import { cx } from '@/components/ui/cx'

type FreeDeliveryMeterProps = {
  className?: string
}

export function FreeDeliveryMeter({ className }: FreeDeliveryMeterProps) {
  const { status, totals } = useTotals()

  if (status !== 'ready') return null

  const unlocked = totals.freeDeliveryGap === 0
  const reached = FREE_DELIVERY_THRESHOLD - totals.freeDeliveryGap
  const percent = (reached / FREE_DELIVERY_THRESHOLD) * 100
  const message = unlocked
    ? 'Free delivery unlocked'
    : `Add ${formatINR(totals.freeDeliveryGap)} more for free delivery`

  return (
    <div className={className}>
      <p aria-hidden="true" className="text-[14px]">
        {unlocked ? (
          <span className="font-semibold">{message}</span>
        ) : (
          <>
            Add{' '}
            <span className="font-semibold tabular-nums">{formatINR(totals.freeDeliveryGap)}</span>{' '}
            more for free delivery
          </>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Free delivery"
        aria-valuemin={0}
        aria-valuemax={FREE_DELIVERY_THRESHOLD}
        aria-valuenow={reached}
        aria-valuetext={message}
        className="mt-2 h-2 border border-line bg-well"
      >
        <div
          className={cx(
            'h-full bg-kapton transition-[width] duration-300 ease-out',
            !unlocked && percent > 0 && 'border-r border-line',
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
