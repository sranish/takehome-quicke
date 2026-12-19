import { useMemo, type ReactNode } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { coupons } from '@/data/coupons'
import { bestCoupon, evaluateCoupon, rankCoupons } from '@/domain/coupons'
import { formatINR } from '@/domain/money'
import type { Coupon, RankedCoupon } from '@/domain/types'
import { useProducts } from '@/hooks/useProducts'
import { useTotals } from '@/hooks/useTotals'
import { selectCount, useBag } from '@/store/bag'
import PageTitle from '@/components/layout/PageTitle'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/Toast'
import { VisuallyHidden } from '@/components/ui/VisuallyHidden'
import { CodeEntry } from './CodeEntry'
import { CouponTicket } from './CouponTicket'

function Frame({ meta, children }: { meta?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-content px-4 pb-16 sm:px-6">
      <PageTitle index="03" label="Coupons" title="Coupons" meta={meta} />
      <ButtonLink variant="link" to="/bag" className="mt-2">
        <Icon name="arrow-left" size={16} />
        Back to bag
      </ButtonLink>
      {children}
    </div>
  )
}

export default function CouponsScreen() {
  const navigate = useNavigate()
  const { retry } = useProducts()
  const { status, lines, totals } = useTotals()
  const itemCount = useBag(selectCount)
  const appliedCode = useBag((state) => state.couponCode)
  const applyCoupon = useBag((state) => state.applyCoupon)
  const removeCoupon = useBag((state) => state.removeCoupon)

  const ranked = useMemo(() => rankCoupons(coupons, lines, new Date()), [lines])
  const best = useMemo(() => bestCoupon(coupons, lines, new Date()), [lines])

  if (itemCount === 0) {
    return <Navigate to="/bag" replace />
  }

  if (status === 'loading') {
    return (
      <Frame>
        <VisuallyHidden>Loading coupons</VisuallyHidden>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-52 md:col-span-2" />
          <Skeleton className="h-52" />
          <Skeleton className="h-52" />
        </div>
      </Frame>
    )
  }

  if (status === 'error') {
    return (
      <Frame>
        <div role="alert" className="mt-4 border-t border-line pt-6">
          <h2 className="display text-[clamp(36px,7vw,64px)]">Catalogue did not load</h2>
          <p className="mt-3 max-w-[44ch] text-ink-2">
            Coupons are checked against the prices in the bag, and those did not arrive. Try again.
          </p>
          <Button variant="ink" onClick={retry} className="mt-6">
            Retry
          </Button>
        </div>
      </Frame>
    )
  }

  const available = ranked.filter((entry) => entry.evaluation.status === 'available')
  const unavailable = ranked.filter((entry) => entry.evaluation.status === 'unavailable')

  function applyAndReturn(coupon: Coupon) {
    const evaluation = evaluateCoupon(coupon, lines, new Date())
    if (evaluation.status !== 'available') return
    applyCoupon(coupon.code)
    toast({ message: `${coupon.code} applied. ${formatINR(evaluation.discount)} off.` })
    navigate('/bag')
  }

  function remove(code: string) {
    removeCoupon()
    toast({ message: `${code} removed.` })
  }

  function renderTicket(entry: RankedCoupon) {
    const isBest = entry.coupon.code === best?.code
    return (
      <li key={entry.coupon.code} className={isBest ? 'md:col-span-2' : undefined}>
        <CouponTicket
          ranked={entry}
          best={isBest}
          applied={entry.coupon.code === appliedCode}
          onApply={() => applyAndReturn(entry.coupon)}
          onRemove={() => remove(entry.coupon.code)}
        />
      </li>
    )
  }

  return (
    <Frame meta={`${available.length} of ${ranked.length} usable`}>
      <div className="mt-2 grid gap-x-12 gap-y-6 border-b border-line pb-8 md:grid-cols-[5fr_7fr] md:items-start">
        <div>
          <p className="label-mono">Bag value</p>
          <p className="display mt-2 text-[56px] tabular-nums md:text-[72px]">
            {formatINR(totals.subtotal)}
          </p>
          <p className="mt-2 text-[14px] text-ink-2">
            {itemCount === 1 ? '1 item' : `${itemCount} items`}, before coupon and delivery.
          </p>
        </div>
        <CodeEntry lines={lines} onApply={applyAndReturn} />
      </div>

      <section aria-labelledby="coupons-available" className="mt-10">
        <SectionLabel index="01">
          <span id="coupons-available">Available ({available.length})</span>
        </SectionLabel>
        {available.length > 0 ? (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">{available.map(renderTicket)}</ul>
        ) : (
          <p className="mt-5 max-w-[44ch] text-ink-2">
            No coupon works on this bag yet. The closest ones come first below.
          </p>
        )}
      </section>

      {unavailable.length > 0 && (
        <section aria-labelledby="coupons-unavailable" className="mt-12">
          <SectionLabel index="02">
            <span id="coupons-unavailable">Unavailable ({unavailable.length})</span>
          </SectionLabel>
          <ul className="mt-5 grid gap-4 md:grid-cols-2">{unavailable.map(renderTicket)}</ul>
        </section>
      )}
    </Frame>
  )
}
