import type { ReactNode } from 'react'
import PageTitle from '@/components/layout/PageTitle'
import { FreeDeliveryMeter } from '@/components/order/FreeDeliveryMeter'
import { PriceManifest } from '@/components/order/PriceManifest'
import { SPLIT_COLUMNS } from '@/components/layout/splitColumns'
import { ButtonLink } from '@/components/ui/Button'
import { CatalogueError } from '@/components/ui/CatalogueError'
import { Manifest, ManifestRow, ManifestTotal } from '@/components/ui/Manifest'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Skeleton } from '@/components/ui/Skeleton'
import { VisuallyHidden } from '@/components/ui/VisuallyHidden'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useProducts } from '@/hooks/useProducts'
import { useTotals } from '@/hooks/useTotals'
import { formatINR } from '@/domain/money'
import { plural } from '@/domain/plural'
import { selectCount, useBag } from '@/store/bag'
import { LINES_ID } from './bagActions'
import { BagLineRow } from './BagLineRow'
import { CheckoutBar, PanelCheckout } from './CheckoutAction'
import { CouponRow } from './CouponRow'

const linesColumn = 'pt-6 md:pr-10 md:pb-16'
const panelColumn = 'md:border-l md:border-line md:pb-10 md:pl-10'

function Frame({ meta, children }: { meta: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-content px-4 pb-28 sm:px-6 md:pb-0">
      <PageTitle index="02" label="Bag" title="The hold" meta={meta} />
      {children}
    </div>
  )
}

function EmptyHold() {
  return (
    <div className={SPLIT_COLUMNS}>
      <div className="pt-6 pb-8 md:pr-10 md:pb-16">
        <p className="text-[clamp(22px,3vw,28px)] leading-tight font-semibold">
          The hold is empty.
        </p>
        <p className="mt-3 max-w-[44ch] text-ink-2">
          Nothing recovered yet. The yard is still full.
        </p>
        <ButtonLink to="/" className="mt-6">
          Back to the catalogue
        </ButtonLink>
      </div>
      <aside aria-labelledby="empty-manifest" className={panelColumn}>
        <div className="border-t border-line pt-8 md:border-t-0 md:pt-6">
          <SectionLabel index="02.1" className="mb-5">
            <span id="empty-manifest">Manifest</span>
          </SectionLabel>
          <Manifest>
            <ManifestRow label="Lots aboard" value="0" />
            <ManifestRow label="Total MRP" value={formatINR(0)} />
            <ManifestRow label="Delivery" value={formatINR(0)} />
            <ManifestTotal label="Amount payable" value={formatINR(0)} />
          </Manifest>
        </div>
      </aside>
    </div>
  )
}

function LoadingRows({ rows }: { rows: number }) {
  return (
    <div className={SPLIT_COLUMNS}>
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
        <EmptyHold />
      </Frame>
    )
  }

  if (status === 'loading') {
    return (
      <Frame meta={plural(count, 'item')}>
        <LoadingRows rows={Math.min(savedLines, 4)} />
      </Frame>
    )
  }

  if (status === 'error') {
    return (
      <Frame meta={plural(count, 'item')}>
        <CatalogueError
          body="The bag is still saved on this device. Load the catalogue again to see it."
          onRetry={retry}
        />
      </Frame>
    )
  }

  const blockedCount = lines.filter((detailed) => !detailed.variant.inStock).length

  return (
    <Frame meta={plural(count, 'item')}>
      <div className={SPLIT_COLUMNS}>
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
          <div className="border-t border-line pt-8 md:sticky md:top-(--header-h) md:border-t-0 md:pt-6">
            <SectionLabel index="02.1" className="mb-4">
              Coupon
            </SectionLabel>
            <CouponRow />
            <SectionLabel index="02.2" className="mt-4 mb-4">
              <span id="bag-manifest">Manifest</span>
            </SectionLabel>
            <PriceManifest headingId="bag-manifest" />
            {isDesktop && (
              <div className="mt-4">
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
