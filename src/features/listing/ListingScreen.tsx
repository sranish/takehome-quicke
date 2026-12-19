import PageTitle from '@/components/layout/PageTitle'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { useProducts } from '@/hooks/useProducts'
import { useWishlist } from '@/store/wishlist'
import {
  countByCategory,
  describeQuery,
  filterLots,
  hasFilters,
  sortLots,
  withoutFilters,
} from './listingQuery'
import { LotGrid, LotGridSkeleton } from './LotGrid'
import { Toolbar } from './Toolbar'
import { useListingQuery } from './useListingQuery'

const metaByStatus = {
  loading: 'Counting lots',
  error: 'Catalogue offline',
}

export default function ListingScreen() {
  const { status, products, retry } = useProducts()
  const { query, update, searchFor } = useListingQuery()
  const savedIds = useWishlist((state) => state.ids)

  const filtered = hasFilters(query)
  const lots = sortLots(filterLots(products, query, savedIds), query.sort)
  const counts =
    status === 'ready'
      ? countByCategory(filterLots(products, { ...query, category: 'all' }, savedIds))
      : null
  const withFeature = query.sort === 'featured' && !filtered
  const nothingSaved = query.savedOnly && savedIds.length === 0

  function clearFilters() {
    update(withoutFilters(query))
  }

  return (
    <div className="mx-auto max-w-content px-4 pb-16 sm:px-6">
      <PageTitle
        index="01"
        label="Catalogue"
        title="Sold as found"
        meta={status === 'ready' ? `${products.length} lots in the yard` : metaByStatus[status]}
      />

      {status === 'error' ? (
        <div role="alert" className="-mt-px">
          <EmptyState
            title="The catalogue did not load."
            body="The yard did not answer the request. Check the connection, then try again."
            action={<Button onClick={retry}>Retry</Button>}
          />
        </div>
      ) : (
        <>
          <Toolbar query={query} counts={counts} onChange={update} searchFor={searchFor} />

          <div className="flex min-h-11 items-center gap-3">
            <p role="status" className="label-mono font-medium">
              {status === 'ready' ? describeQuery(query, lots.length) : 'Loading lots'}
            </p>
            <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-line" />
            {filtered && (
              <Button variant="link" onClick={clearFilters} className="shrink-0">
                Clear filters
              </Button>
            )}
          </div>

          {status === 'loading' && <LotGridSkeleton withFeature={withFeature} />}

          {status === 'ready' && lots.length === 0 && (
            <EmptyState
              title={nothingSaved ? 'Nothing saved yet.' : 'Nothing matches.'}
              body={
                nothingSaved
                  ? 'Use the heart on a lot to keep it here.'
                  : 'No lot in the yard fits these filters.'
              }
              action={<Button onClick={clearFilters}>Clear filters</Button>}
            />
          )}

          {status === 'ready' && lots.length > 0 && (
            <>
              <LotGrid lots={lots} withFeature={withFeature} />
              <p className="label-mono py-6 text-ink-2">
                End of catalogue. Lots are sold as found.
              </p>
            </>
          )}
        </>
      )}
    </div>
  )
}
