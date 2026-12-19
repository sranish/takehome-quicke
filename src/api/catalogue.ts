import products from '@/data/products.json'
import type { Product } from '@/domain/types'

const LATENCY_MS = 700

let hasFailedOnce = false

function shouldFail(): boolean {
  if (hasFailedOnce) return false
  return new URLSearchParams(window.location.search).get('fail') === '1'
}

export function fetchProducts(): Promise<Product[]> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (shouldFail()) {
        hasFailedOnce = true
        reject(new Error('The catalogue did not load.'))
      } else {
        resolve(products as Product[])
      }
    }, LATENCY_MS)
  })
}
