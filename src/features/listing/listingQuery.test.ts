import { describe, expect, it } from 'vitest'
import { makeProduct } from '@/test/fixtures'
import type { Product } from '@/domain/types'
import {
  countByCategory,
  defaultQuery,
  describeQuery,
  filterLots,
  hasFilters,
  parseQuery,
  sortLots,
  toSearchParams,
  withoutFilters,
} from './listingQuery'

function lot(lotNumber: string, overrides: Partial<Product>): Product {
  return { ...makeProduct(lotNumber, 500), lot: `LOT ${lotNumber}`, ...overrides }
}

const tile = lot('001', {
  name: 'Heat shield tile',
  brand: 'Canaveral Yard',
  price: 12499,
  mrp: 15999,
})
const patch = lot('002', {
  name: 'Mission patch',
  brand: 'Baikonur Surplus',
  category: 'wearables',
  price: 499,
  mrp: 499,
})
const pouch = lot('003', {
  name: 'Drink pouch',
  brand: 'Kourou Dry Goods',
  category: 'provisions',
  price: 199,
  mrp: 349,
})
const rope = lot('004', {
  name: 'Core rope memory',
  brand: 'Canaveral Yard',
  price: 3000,
  mrp: 3100,
  variants: [{ id: 'flown', label: 'Flown', inStock: false }],
})
const lots = [tile, patch, pouch, rope]

function ids(products: Product[]): string[] {
  return products.map((product) => product.id)
}

describe('parseQuery', () => {
  it('returns the defaults for an empty query string', () => {
    expect(parseQuery(new URLSearchParams(''))).toEqual(defaultQuery)
  })

  it('reads every known parameter', () => {
    const params = new URLSearchParams(
      'cat=paper&sort=discount&price=over-5000&stock=1&saved=1&q=tile',
    )
    expect(parseQuery(params)).toEqual({
      category: 'paper',
      sort: 'discount',
      price: 'over-5000',
      inStockOnly: true,
      savedOnly: true,
      search: 'tile',
    })
  })

  it('falls back to the defaults for garbage values', () => {
    const params = new URLSearchParams('cat=shoes&sort=random&price=-5&stock=yes&saved=true')
    expect(parseQuery(params)).toEqual(defaultQuery)
  })

  it('cuts an oversized search term', () => {
    const params = new URLSearchParams({ q: 'x'.repeat(500) })
    expect(parseQuery(params).search).toHaveLength(60)
  })
})

describe('toSearchParams', () => {
  it('leaves defaults out of the URL', () => {
    expect(toSearchParams(defaultQuery, new URLSearchParams('')).toString()).toBe('')
  })

  it('round trips through parseQuery', () => {
    const query = {
      ...defaultQuery,
      category: 'hardware' as const,
      inStockOnly: true,
      search: 'heat tile',
    }
    expect(parseQuery(toSearchParams(query, new URLSearchParams('')))).toEqual(query)
  })

  it('keeps parameters it does not own and drops ones reset to default', () => {
    const current = new URLSearchParams('fail=1&cat=paper')
    expect(toSearchParams(defaultQuery, current).toString()).toBe('fail=1')
  })
})

describe('hasFilters and withoutFilters', () => {
  it('does not count sort as a filter', () => {
    expect(hasFilters({ ...defaultQuery, sort: 'discount' })).toBe(false)
  })

  it('ignores a search of only spaces', () => {
    expect(hasFilters({ ...defaultQuery, search: '   ' })).toBe(false)
  })

  it('clears filters and keeps the sort', () => {
    const query = { ...defaultQuery, sort: 'price-asc' as const, savedOnly: true, search: 'tile' }
    expect(withoutFilters(query)).toEqual({ ...defaultQuery, sort: 'price-asc' })
  })
})

describe('filterLots', () => {
  it('returns everything by default', () => {
    expect(filterLots(lots, defaultQuery, [])).toEqual(lots)
  })

  it('filters by category', () => {
    expect(ids(filterLots(lots, { ...defaultQuery, category: 'wearables' }, []))).toEqual(['002'])
  })

  it('filters by price band, edges included', () => {
    const edge = lot('005', { price: 5000 })
    const result = filterLots([...lots, edge], { ...defaultQuery, price: '1000-5000' }, [])
    expect(ids(result)).toEqual(['004', '005'])
  })

  it('hides lots with every variant out of stock', () => {
    expect(ids(filterLots(lots, { ...defaultQuery, inStockOnly: true }, []))).toEqual([
      '001',
      '002',
      '003',
    ])
  })

  it('keeps only saved lots', () => {
    expect(ids(filterLots(lots, { ...defaultQuery, savedOnly: true }, ['003']))).toEqual(['003'])
  })

  it('searches name, brand and lot number without caring about case', () => {
    expect(ids(filterLots(lots, { ...defaultQuery, search: ' canaveral ' }, []))).toEqual([
      '001',
      '004',
    ])
    expect(ids(filterLots(lots, { ...defaultQuery, search: 'PATCH' }, []))).toEqual(['002'])
    expect(ids(filterLots(lots, { ...defaultQuery, search: 'lot 003' }, []))).toEqual(['003'])
  })

  it('matches every search word, in any order and across fields', () => {
    const product = lot('007', { name: 'Field press', brand: 'Kessler Works' })
    const others = [lot('008', { name: 'Field kettle', brand: 'Kessler Works' })]
    const find = (search: string) =>
      ids(filterLots([product, ...others], { ...defaultQuery, search }, []))

    expect(find('press field')).toEqual(['007'])
    expect(find('works   press')).toEqual(['007'])
    expect(find('007 press')).toEqual(['007'])
    expect(find('field')).toEqual(['007', '008'])
    expect(find('press kettle')).toEqual([])
  })

  it('finds a lot number typed without the space', () => {
    expect(ids(filterLots(lots, { ...defaultQuery, search: 'lot003' }, []))).toEqual(['003'])
  })

  it('combines filters', () => {
    const query = { ...defaultQuery, search: 'canaveral', inStockOnly: true }
    expect(ids(filterLots(lots, query, []))).toEqual(['001'])
  })
})

describe('sortLots', () => {
  const shuffled = [pouch, rope, tile, patch]

  it('puts featured in lot order', () => {
    expect(ids(sortLots(shuffled, 'featured'))).toEqual(['001', '002', '003', '004'])
  })

  it('sorts by price both ways', () => {
    expect(ids(sortLots(shuffled, 'price-asc'))).toEqual(['003', '002', '004', '001'])
    expect(ids(sortLots(shuffled, 'price-desc'))).toEqual(['001', '004', '002', '003'])
  })

  it('sorts by discount percent, undiscounted lots last', () => {
    expect(ids(sortLots(shuffled, 'discount'))).toEqual(['003', '001', '004', '002'])
  })

  it('does not reorder the array it was given', () => {
    sortLots(shuffled, 'price-asc')
    expect(ids(shuffled)).toEqual(['003', '004', '001', '002'])
  })
})

describe('countByCategory', () => {
  it('counts each category and the total', () => {
    expect(countByCategory(lots)).toEqual({
      all: 4,
      hardware: 2,
      wearables: 1,
      provisions: 1,
      paper: 0,
      fragments: 0,
    })
  })
})

describe('describeQuery', () => {
  it('uses the singular for one lot', () => {
    expect(describeQuery(defaultQuery, 1)).toBe('1 lot')
  })

  it('lists the active filters after the count', () => {
    const query = {
      ...defaultQuery,
      category: 'paper' as const,
      inStockOnly: true,
      search: ' kit ',
    }
    expect(describeQuery(query, 2)).toBe('2 lots / paper / in stock / "kit"')
  })
})
