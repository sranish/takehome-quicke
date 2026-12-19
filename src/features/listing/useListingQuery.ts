import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { parseQuery, toSearchParams, type ListingQuery } from './listingQuery'

export type QueryPatch = Partial<ListingQuery>
export type HistoryMode = 'push' | 'replace'

export function useListingQuery() {
  const [params, setParams] = useSearchParams()
  const query = useMemo(() => parseQuery(params), [params])

  function update(patch: QueryPatch, mode: HistoryMode = 'push') {
    const latest = new URLSearchParams(window.location.search)
    const next = toSearchParams({ ...parseQuery(latest), ...patch }, latest)
    setParams(next, { replace: mode === 'replace' })
  }

  function searchFor(patch: QueryPatch): string {
    return toSearchParams({ ...query, ...patch }, params).toString()
  }

  return { query, update, searchFor }
}
