import { useMemo, type ReactNode } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { coupons } from '@/data/coupons'
import { bestOf, rankCoupons } from '@/domain/coupons'
import { formatINR } from '@/domain/money'
import { plural } from '@/domain/plural'
import type { Coupon, RankedCoupon } from '@/domain/types'
import { useProducts } from '@/hooks/useProducts'
import { useTotals } from '@/hooks/useTotals'
import { selectCount, useBag } from '@/store/bag'
import PageTitle from '@/components/layout/PageTitle'
import { CatalogueError } from '@/components/ui/CatalogueError'
import { Icon } from '@/components/ui/Icon'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/Toast'
import { VisuallyHidden } from '@/components/ui/VisuallyHidden'
import { removeCoupon } from '@/features/bag/bagActions'
import { CodeEntry } from './CodeEntry'
import { CouponTicket, ticketActionId, ticketTitleId } from './CouponTicket'

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-content px-4 pb-16 sm:px-6">
      <PageTitle
        index="03"
        label="Coupons"
        title="Coupons"
        meta={
          <Link to="/bag" className="inline-flex min-h-11 items-center gap-2 font-medium">
            <Icon name="arrow-left" size={14} />
            Back to bag
          </Link>
        }
      />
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

  const { now, ranked } = useMemo(() => {
    const now = new Date()
    return { now, ranked: rankCoupons(coupons, lines, now) }
  }, [lines])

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
        <CatalogueError
          body="Coupons are checked against the prices in the bag, and those did not arrive."
          onRetry={retry}
        />
      </Frame>
    )
  }

  const available = ranked.filter((entry) => entry.evaluation.status === 'available')
  const unavailable = ranked.filter((entry) => entry.evaluation.status === 'unavailable')

  const bestCode = bestOf(ranked)?.coupon.code ?? null

  function applyAndReturn(coupon: Coupon) {
    const evaluation = ranked.find((entry) => entry.coupon.code === coupon.code)?.evaluation
    if (evaluation?.status !== 'available') return
    applyCoupon(coupon.code)
    toast({ message: `${coupon.code} applied. ${formatINR(evaluation.discount)} off.` })
    navigate('/bag')
  }

  function remove(code: string) {
    removeCoupon(code)
    requestAnimationFrame(() => {
      const target =
        document.getElementById(ticketActionId(code)) ??
        document.getElementById(ticketTitleId(code))
      target?.focus()
    })
  }

  function renderTicket(entry: RankedCoupon) {
    const isBest = entry.coupon.code === bestCode
    return (
      <li key={entry.coupon.code} className={isBest ? 'md:col-span-2' : undefined}>
        <CouponTicket
          ranked={entry}
          now={now}
          best={isBest}
          applied={entry.coupon.code === appliedCode}
          onApply={() => applyAndReturn(entry.coupon)}
          onRemove={() => remove(entry.coupon.code)}
        />
      </li>
    )
  }

  return (
    <Frame>
      <div className="mt-2 grid gap-x-12 gap-y-6 border-b border-line pb-8 md:grid-cols-[5fr_7fr] md:items-start">
        <div>
          <p className="label-mono">Bag value</p>
          <p className="display mt-2 text-[56px] tabular-nums md:text-[72px]">
            {formatINR(totals.subtotal)}
          </p>
          <p className="mt-2 text-[14px] text-ink-2">
            {plural(itemCount, 'item')}, before coupon and delivery.
          </p>
        </div>
        <CodeEntry lines={lines} now={now} onApply={applyAndReturn} />
      </div>

      <section aria-labelledby="coupons-available" className="mt-10">
        <SectionLabel index="01">
          <span id="coupons-available">
            Available ({available.length} of {ranked.length})
          </span>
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
