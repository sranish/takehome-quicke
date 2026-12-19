import { Price } from '@/components/ui/Price'
import { Skeleton } from '@/components/ui/Skeleton'
import type { Product } from '@/domain/types'
import { AddToBag } from './AddToBag'
import { isInStock } from './listingQuery'
import { LotPlate } from './LotPlate'
import { useWideLayout } from './useWideLayout'

const grid =
  'relative grid grid-cols-2 border-l border-t border-line after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-line md:grid-cols-3 lg:grid-cols-4'
const cell = 'flex min-w-0 flex-col border-b border-r border-line'
const featureCell = `${cell} col-span-2 md:row-span-2`
const cellBody = 'flex flex-1 flex-col p-2.5 md:p-4'
const FIRST_ROW_CELLS = 4

type LotGridProps = {
  lots: Product[]
  withFeature: boolean
}

export function LotGrid({ lots, withFeature }: LotGridProps) {
  return (
    <div>
      <ul className={grid}>
        {lots.map((product, position) =>
          withFeature && position === 0 ? (
            <FeatureCell key={product.id} product={product} />
          ) : (
            <LotCell key={product.id} product={product} eager={position < FIRST_ROW_CELLS} />
          ),
        )}
      </ul>
      <p className="label-mono -mt-px border border-line px-2.5 py-4 text-ink-2 md:px-4">
        End of catalogue. Lots are sold as found.
      </p>
    </div>
  )
}

function LotCell({ product, eager }: { product: Product; eager: boolean }) {
  return (
    <li className={cell}>
      <article className="flex flex-1 flex-col">
        <div className={cellBody}>
          <LotPlate product={product} eager={eager} dimmed={!isInStock(product)} />
          <p className="label-mono mt-3 truncate text-ink-2 max-md:tracking-normal">
            {product.brand}
          </p>
          <h2 className="mt-1 line-clamp-2 min-h-[2lh] font-medium leading-snug">{product.name}</h2>
          <Price
            price={product.price}
            mrp={product.mrp}
            className="mt-auto min-h-[70px] content-start pt-3 [&>span:first-child]:w-full"
          />
        </div>
        <AddToBag product={product} />
      </article>
    </li>
  )
}

function FeatureCell({ product }: { product: Product }) {
  const wide = useWideLayout()

  return (
    <li className={featureCell}>
      <article className={cellBody}>
        <LotPlate
          product={product}
          ratio={wide ? 'auto' : '4 / 3'}
          eager
          dimmed={!isInStock(product)}
          className="md:min-h-0 md:flex-1"
        />
        <div className="mt-4 grid gap-x-8 gap-y-5 md:mt-5 md:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="label-mono text-ink-2">{product.brand}</p>
            <h2 className="display mt-2 line-clamp-3 text-[clamp(36px,4.6vw,60px)] font-black">
              {product.name}
            </h2>
            <p className="mt-3 max-w-[38ch] text-ink-2">{product.blurb}</p>
          </div>
          <div className="flex flex-col">
            <dl className="flex flex-col gap-2 border-y border-line py-3">
              {product.specs.map((spec) => (
                <div key={spec.label} className="flex items-baseline">
                  <dt className="label-mono flex flex-1 items-baseline text-ink-2 after:leader">
                    {spec.label}
                  </dt>
                  <dd className="label-mono font-medium">{spec.value}</dd>
                </div>
              ))}
            </dl>
            <Price price={product.price} mrp={product.mrp} size="lg" className="mt-auto py-4" />
            <AddToBag product={product} look="primary" />
          </div>
        </div>
      </article>
    </li>
  )
}

const SKELETON_CELLS = 8

export function LotGridSkeleton({ withFeature }: { withFeature: boolean }) {
  const wide = useWideLayout()
  const cells = Array.from({ length: SKELETON_CELLS }, (_, position) => position)

  return (
    <ul aria-hidden="true" className={grid}>
      {withFeature && (
        <li className={featureCell}>
          <div className={cellBody}>
            <Skeleton className={wide ? 'min-h-0 flex-1' : 'aspect-4/3'} />
            <div className="mt-4 grid gap-x-8 gap-y-5 md:mt-5 md:grid-cols-[1.15fr_1fr]">
              <div>
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="mt-2 h-[clamp(72px,9.2vw,108px)] w-4/5" />
                <Skeleton className="mt-3 h-10 w-full" />
              </div>
              <div>
                <Skeleton className="h-[86px] w-full" />
                <Skeleton className="my-4 h-[58px] w-48" />
                <Skeleton className="h-14 w-full" />
              </div>
            </div>
          </div>
        </li>
      )}
      {cells.map((position) => (
        <li key={position} className={cell}>
          <div className={cellBody}>
            <Skeleton className="aspect-4/5" />
            <Skeleton className="mt-3 h-3.5 w-24" />
            <Skeleton className="mt-1 h-[2lh] w-4/5" />
            <div className="mt-auto pt-3">
              <Skeleton className="h-[58px] w-28" />
            </div>
          </div>
          <div className="h-11 border-t border-line" />
        </li>
      ))}
    </ul>
  )
}
