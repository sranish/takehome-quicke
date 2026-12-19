import type { ReactNode } from 'react'
import PageTitle from '@/components/layout/PageTitle'
import { FreeDeliveryMeter } from '@/components/order/FreeDeliveryMeter'
import { PriceManifest } from '@/components/order/PriceManifest'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Skeleton } from '@/components/ui/Skeleton'
import { VisuallyHidden } from '@/components/ui/VisuallyHidden'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useProducts } from '@/hooks/useProducts'
import { useTotals } from '@/hooks/useTotals'
import { selectCount, useBag } from '@/store/bag'
import { LINES_ID } from './bagActions'
import { BagLineRow } from './BagLineRow'
import { CheckoutBar, PanelCheckout } from './CheckoutAction'
import { CouponRow } from './CouponRow'

const columns = 'md:grid md:grid-cols-[minmax(0,62fr)_minmax(0,38fr)]'
const linesColumn = 'pt-6 md:pr-10 md:pb-16'
const panelColumn = 'md:border-l md:border-line md:pl-10'

function Frame({ meta, children }: { meta: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-content px-4 pb-28 sm:px-6 md:pb-0">
      <PageTitle index="02" label="Bag" title="The hold" meta={meta} />
      {children}
    </div>
  )
}

function itemsLabel(count: number): string {
  return count === 1 ? '1 item' : `${count} items`
}

function LoadingRows({ rows }: { rows: number }) {
  return (
    <div className={columns}>
      <div className={linesColumn}>
        <VisuallyHidden>Loading the bag</VisuallyHidden>
        <Skeleton className="h-4 w-56" />
        <Skeleton className="mt-2 h-2" />
        <ul className="mt-6 divide-y divide-line border-t border-line">
          {Array.from({ length: rows }, (_, row) => (
            <li key={row} className="flex gap-4 py-5 sm:gap-5 sm:py-6">
              <Skeleton className="h-[110px] w-22 shrink-0" />
              <div className="flex flex-1 flex-col gap-3">
                <Skeleton className="h-3 w-40" />
                <Skeleton className="h-5 w-4/5 max-w-72" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-2 h-11 max-w-60" />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className={panelColumn}>
        <div className="pt-8 md:pt-6">
          <PriceManifest />
        </div>
      </div>
    </div>
  )
}

export default function BagScreen() {
  const { status, lines, totals } = useTotals()
  const { retry } = useProducts()
  const savedLines = useBag((state) => state.lines.length)
  const count = useBag(selectCount)
  const isDesktop = useMediaQuery('(width >= 900px)')

  if (savedLines === 0) {
    return (
      <Frame meta="Empty">
        <div className="-mt-px">
          <EmptyState
            title="The hold is empty."
            body="Nothing recovered yet. The yard is still full."
            action={<ButtonLink to="/">Back to the catalogue</ButtonLink>}
          />
        </div>
      </Frame>
    )
  }

  if (status === 'loading') {
    return (
      <Frame meta={itemsLabel(count)}>
        <LoadingRows rows={Math.min(savedLines, 4)} />
      </Frame>
    )
  }

  if (status === 'error') {
    return (
      <Frame meta={itemsLabel(count)}>
        <div className="pt-6 pb-10">
          <h2 className="display text-[clamp(32px,6vw,56px)]">The catalogue did not load.</h2>
          <p className="mt-4 max-w-[44ch] text-ink-2">
            The bag is still saved on this device. Load the catalogue again to see it.
          </p>
          <Button className="mt-6" onClick={retry}>
            Try again
          </Button>
        </div>
      </Frame>
    )
  }

  const blockedCount = lines.filter((detailed) => !detailed.variant.inStock).length

  return (
    <Frame meta={itemsLabel(count)}>
      <div className={columns}>
        <section aria-labelledby="bag-lots" className={linesColumn}>
          <h2 id="bag-lots" className="sr-only">
            Lots
          </h2>
          <FreeDeliveryMeter />
          <ul
            id={LINES_ID}
            tabIndex={-1}
            aria-label="Lots in the bag"
            className="mt-6 divide-y divide-line border-t border-line"
          >
            {lines.map((detailed) => (
              <BagLineRow
                key={`${detailed.line.productId}:${detailed.line.variantId}`}
                detailed={detailed}
              />
            ))}
          </ul>
        </section>

        <aside aria-label="Order summary" className={panelColumn}>
          <div className="border-t border-line pt-8 md:sticky md:top-(--header-h) md:border-t-0 md:pt-6 md:pb-16">
            <SectionLabel index="02.1" className="mb-4">
              Coupon
            </SectionLabel>
            <CouponRow />
            <SectionLabel index="02.2" className="mt-8 mb-5">
              <span id="bag-manifest">Manifest</span>
            </SectionLabel>
            <PriceManifest headingId="bag-manifest" />
            {isDesktop && (
              <div className="mt-8">
                <PanelCheckout payable={totals.payable} blockedCount={blockedCount} />
              </div>
            )}
          </div>
        </aside>
      </div>
      {!isDesktop && <CheckoutBar payable={totals.payable} blockedCount={blockedCount} />}
    </Frame>
  )
}
