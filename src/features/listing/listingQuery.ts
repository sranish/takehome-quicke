import { discountPercent, formatINR } from '@/domain/money'
import type { Category, Product } from '@/domain/types'

export type CategoryFilter = Category | 'all'
export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'discount'
export type PriceBandId = 'any' | 'under-1000' | '1000-5000' | 'over-5000'

export type ListingQuery = {
  category: CategoryFilter
  sort: SortKey
  price: PriceBandId
  inStockOnly: boolean
  savedOnly: boolean
  search: string
}

export type CategoryCounts = Record<CategoryFilter, number>

type PriceBand = { id: PriceBandId; label: string; min: number; max: number }

export const categories: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'wearables', label: 'Wearables' },
  { id: 'provisions', label: 'Provisions' },
  { id: 'paper', label: 'Paper' },
  { id: 'fragments', label: 'Fragments' },
]

export const sortOptions: { id: SortKey; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price low to high' },
  { id: 'price-desc', label: 'Price high to low' },
  { id: 'discount', label: 'Discount' },
]

export const priceBands: PriceBand[] = [
  { id: 'any', label: 'Any price', min: 0, max: Infinity },
  { id: 'under-1000', label: `Under ${formatINR(1000)}`, min: 0, max: 999 },
  { id: '1000-5000', label: `${formatINR(1000)} to ${formatINR(5000)}`, min: 1000, max: 5000 },
  { id: 'over-5000', label: `Over ${formatINR(5000)}`, min: 5001, max: Infinity },
]

export const SEARCH_MAX_LENGTH = 60

export const defaultQuery: ListingQuery = {
  category: 'all',
  sort: 'featured',
  price: 'any',
  inStockOnly: false,
  savedOnly: false,
  search: '',
}

function pickId<Id extends string>(raw: string | null, options: { id: Id }[], fallback: Id): Id {
  return options.find((option) => option.id === raw)?.id ?? fallback
}

export function parseQuery(params: URLSearchParams): ListingQuery {
  return {
    category: pickId(params.get('cat'), categories, defaultQuery.category),
    sort: pickId(params.get('sort'), sortOptions, defaultQuery.sort),
    price: pickId(params.get('price'), priceBands, defaultQuery.price),
    inStockOnly: params.get('stock') === '1',
    savedOnly: params.get('saved') === '1',
    search: (params.get('q') ?? '').slice(0, SEARCH_MAX_LENGTH),
  }
}

function setUnlessDefault(params: URLSearchParams, key: string, value: string, fallback: string) {
  if (value === fallback) {
    params.delete(key)
  } else {
    params.set(key, value)
  }
}

export function toSearchParams(query: ListingQuery, current: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams(current)
  setUnlessDefault(next, 'cat', query.category, defaultQuery.category)
  setUnlessDefault(next, 'sort', query.sort, defaultQuery.sort)
  setUnlessDefault(next, 'price', query.price, defaultQuery.price)
  setUnlessDefault(next, 'stock', query.inStockOnly ? '1' : '', '')
  setUnlessDefault(next, 'saved', query.savedOnly ? '1' : '', '')
  setUnlessDefault(next, 'q', query.search, '')
  return next
}

export function hasFilters(query: ListingQuery): boolean {
  return (
    query.category !== 'all' ||
    query.price !== 'any' ||
    query.inStockOnly ||
    query.savedOnly ||
    query.search.trim() !== ''
  )
}

export function withoutFilters(query: ListingQuery): ListingQuery {
  return { ...defaultQuery, sort: query.sort }
}

export function isInStock(product: Product): boolean {
  return product.variants.some((variant) => variant.inStock)
}

function searchText(product: Product): string {
  const lotWithoutSpaces = product.lot.replace(/\s+/g, '')
  return `${product.lot} ${lotWithoutSpaces} ${product.name} ${product.brand}`.toLowerCase()
}

export function filterLots(
  products: Product[],
  query: ListingQuery,
  savedIds: string[],
): Product[] {
  const band = priceBands.find((candidate) => candidate.id === query.price) ?? priceBands[0]
  const tokens = query.search.toLowerCase().split(/\s+/).filter(Boolean)

  return products.filter((product) => {
    if (query.category !== 'all' && product.category !== query.category) return false
    if (product.price < band.min || product.price > band.max) return false
    if (query.inStockOnly && !isInStock(product)) return false
    if (query.savedOnly && !savedIds.includes(product.id)) return false
    const haystack = searchText(product)
    return tokens.every((token) => haystack.includes(token))
  })
}

function byLot(a: Product, b: Product): number {
  return a.lot.localeCompare(b.lot)
}

export function sortLots(products: Product[], sort: SortKey): Product[] {
  const inLotOrder = [...products].sort(byLot)
  if (sort === 'price-asc') return inLotOrder.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') return inLotOrder.sort((a, b) => b.price - a.price)
  if (sort === 'discount') {
    return inLotOrder.sort(
      (a, b) => discountPercent(b.mrp, b.price) - discountPercent(a.mrp, a.price),
    )
  }
  return inLotOrder
}

export function countByCategory(products: Product[]): CategoryCounts {
  const counts: CategoryCounts = {
    all: products.length,
    hardware: 0,
    wearables: 0,
    provisions: 0,
    paper: 0,
    fragments: 0,
  }
  for (const product of products) {
    counts[product.category] += 1
  }
  return counts
}

export function describeQuery(query: ListingQuery, count: number): string {
  const parts = [count === 1 ? '1 lot' : `${count} lots`]
  if (query.category !== 'all') parts.push(query.category)
  const band = priceBands.find((candidate) => candidate.id === query.price)
  if (band && band.id !== 'any') parts.push(band.label)
  if (query.inStockOnly) parts.push('in stock')
  if (query.savedOnly) parts.push('saved')
  if (query.search.trim() !== '') parts.push(`"${query.search.trim()}"`)
  return parts.join(' / ')
}
