import { resolveLines } from '@/domain/pricing'
import type { BagLine, Category, Coupon, DetailedLine, Product } from '@/domain/types'

export const NOW = new Date(2026, 11, 19, 16, 5)

export function makeProduct(id: string, price: number, category: Category = 'hardware'): Product {
  return {
    id,
    lot: '014',
    brand: 'Test yard',
    name: `Lot ${id}`,
    category,
    price,
    mrp: price * 2,
    images: [],
    variantLabel: 'Size',
    variants: [
      { id: 's', label: 'Small', inStock: true },
      { id: 'l', label: 'Large', inStock: true },
    ],
    specs: [],
    blurb: '',
  }
}

export function makeLines(
  entries: { price: number; qty?: number; category?: Category }[],
): DetailedLine[] {
  const products = entries.map((entry, index) =>
    makeProduct(`p${index}`, entry.price, entry.category),
  )
  const lines: BagLine[] = entries.map((entry, index) => ({
    productId: `p${index}`,
    variantId: 's',
    qty: entry.qty ?? 1,
  }))
  return resolveLines(lines, products)
}

export function makeCoupon(overrides: Partial<Coupon>): Coupon {
  return {
    code: 'TEST',
    title: '',
    description: '',
    terms: [],
    kind: 'flat',
    value: 200,
    minOrder: 1000,
    expiresAt: new Date(2026, 11, 31, 23, 59).toISOString(),
    ...overrides,
  }
}
