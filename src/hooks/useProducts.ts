import { useEffect } from 'react'
import { create } from 'zustand'
import { fetchProducts } from '@/api/catalogue'
import type { Product } from '@/domain/types'
import { useBag } from '@/store/bag'

type CatalogueState = {
  status: 'loading' | 'error' | 'ready'
  products: Product[]
}

const useCatalogue = create<CatalogueState>(() => ({ status: 'loading', products: [] }))

let hasRequested = false

function loadProducts() {
  hasRequested = true
  useCatalogue.setState({ status: 'loading', products: [] })
  fetchProducts().then(
    (products) => {
      useBag.getState().dropMissing(products)
      useCatalogue.setState({ status: 'ready', products })
    },
    () => useCatalogue.setState({ status: 'error', products: [] }),
  )
}

export function useProducts() {
  const { status, products } = useCatalogue()

  useEffect(() => {
    if (!hasRequested) loadProducts()
  }, [])

  return { status, products, retry: loadProducts }
}
