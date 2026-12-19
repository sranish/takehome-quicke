import products from '@/data/products.json'
import type { Product } from '@/domain/types'

const LATENCY_MS = 700

export function fetchProducts(): Promise<Product[]> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      const shouldFail = new URLSearchParams(window.location.search).get('fail') === '1'
      if (shouldFail) {
        reject(new Error('The catalogue did not load.'))
      } else {
        resolve(products as Product[])
      }
    }, LATENCY_MS)
  })
}
