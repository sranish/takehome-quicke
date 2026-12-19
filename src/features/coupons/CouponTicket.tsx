import { isExpired } from '@/domain/coupons'
import { formatDayMonth } from '@/domain/delivery'
import { formatINR } from '@/domain/money'
import type { RankedCoupon } from '@/domain/types'
import { Button } from '@/components/ui/Button'
import { cx } from '@/components/ui/cx'
import { Icon } from '@/components/ui/Icon'
import { CopyCodeButton } from './CopyCodeButton'
import './ticket.css'

export function ticketTitleId(code: string): string {
  return `coupon-${code}-title`
}

export function ticketActionId(code: string): string {
  return `coupon-${code}-action`
}

type CouponTicketProps = {
  ranked: RankedCoupon
  now: Date
  best: boolean
  applied: boolean
  onApply: () => void
  onRemove: () => void
}

export function CouponTicket({ ranked, now, best, applied, onApply, onRemove }: CouponTicketProps) {
  const { coupon, evaluation } = ranked
  const titleId = ticketTitleId(coupon.code)
  const available = evaluation.status === 'available'
  const expiry = formatDayMonth(new Date(coupon.expiresAt))
  const expired = isExpired(coupon, now)
  const faceValue = coupon.kind === 'flat' ? formatINR(coupon.value) : `${coupon.value}%`

  return (
    <article
      aria-labelledby={titleId}
      className={cx('ticket', !available && 'ticket-inert text-ink-2', best && 'ticket-featured')}
    >
      <div className={cx('flex min-w-0 flex-1 flex-col p-4', best && 'md:p-6')}>
        {(best || applied) && (
          <p className="mb-3 flex flex-wrap gap-2">
            {best && (
              <span className="label-mono bg-kapton px-2 py-1 font-semibold">Best offer</span>
            )}
            {applied && (
              <span className="label-mono flex items-center gap-1.5 bg-ink px-2 py-1 font-semibold text-ground">
                <Icon name="check" size={12} />
                {available ? 'Applied' : 'Applied, paused'}
              </span>
            )}
          </p>
        )}

        <h3
          id={titleId}
          tabIndex={-1}
          className={cx('text-[17px] leading-snug font-semibold', best && 'md:text-[22px]')}
        >
          {coupon.title}
        </h3>
        <p className="mt-1 text-[14px] text-ink-2">{coupon.description}</p>

        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[14px]">
          <div className="flex items-baseline gap-2">
            <dt className="label-mono text-ink-2">Min order</dt>
            <dd className="font-medium tabular-nums">{formatINR(coupon.minOrder)}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="label-mono text-ink-2">{expired ? 'Expired' : 'Expires'}</dt>
            <dd className="font-medium tabular-nums">{expiry}</dd>
          </div>
        </dl>

        <details className="ticket-terms mt-1">
          <summary className="label-mono flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
            Terms
            <Icon name="chevron-down" size={14} className="ticket-terms-chevron" />
          </summary>
          <ul className="flex list-inside list-[square] flex-col gap-1 pb-3 text-[14px] text-ink-2">
            {coupon.terms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </details>

        <div className="mt-auto pt-1">
          {evaluation.status === 'unavailable' && (
            <p className="border-t border-ink-3 pt-3 font-semibold text-ink">{evaluation.reason}</p>
          )}
          {applied && (
            <Button
              variant="ghost"
              onClick={onRemove}
              aria-label={`Remove ${coupon.code}`}
              className={cx('w-full sm:w-auto', !available && 'mt-3')}
            >
              Remove
            </Button>
          )}
          {evaluation.status === 'available' && !applied && (
            <Button
              id={ticketActionId(coupon.code)}
              variant={best ? 'primary' : 'ghost'}
              onClick={onApply}
              aria-label={`Apply ${coupon.code}, saves ${formatINR(evaluation.discount)}`}
              className="w-full sm:w-auto sm:min-w-32"
            >
              Apply
            </Button>
          )}
        </div>
      </div>

      <div className={cx('ticket-stub p-3 sm:p-4', best && 'md:p-6')}>
        <p className="font-mono text-[12px] leading-tight font-semibold tracking-[0.04em] break-all">
          {coupon.code}
        </p>
        <p className="mt-4 mb-4 flex flex-col gap-1.5">
          <span className="label-mono">{available ? 'Saves' : 'Offer'}</span>
          <span
            className={cx(
              'display text-[40px] tabular-nums sm:text-[48px]',
              best && 'md:text-[96px]',
              !available && 'text-ink-3',
            )}
          >
            {evaluation.status === 'available' ? formatINR(evaluation.discount) : faceValue}
          </span>
        </p>
        {available && (
          <div className="mt-auto">
            <CopyCodeButton code={coupon.code} />
          </div>
        )}
      </div>

      <span aria-hidden="true" className="ticket-notch ticket-notch-top" />
      <span aria-hidden="true" className="ticket-notch ticket-notch-bottom" />
    </article>
  )
}
