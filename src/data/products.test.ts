import { describe, expect, it } from 'vitest'
import type { Product } from '@/domain/types'
import data from './products.json'

const products = data as Product[]
const publicFiles = Object.keys(import.meta.glob('/public/plates/*'))
const categories = ['hardware', 'wearables', 'provisions', 'paper', 'fragments']

describe('products.json', () => {
  it('lists at least 12 products', () => {
    expect(products.length).toBeGreaterThanOrEqual(12)
  })

  it('gives every product a unique id and lot number', () => {
    expect(new Set(products.map((product) => product.id)).size).toBe(products.length)
    expect(new Set(products.map((product) => product.lot)).size).toBe(products.length)
  })

  it('never prices a product above its mrp', () => {
    for (const product of products) {
      expect(product.price, product.lot).toBeGreaterThan(0)
      expect(product.mrp, product.lot).toBeGreaterThanOrEqual(product.price)
    }
  })

  it('uses only known categories', () => {
    for (const product of products) {
      expect(categories, product.lot).toContain(product.category)
    }
  })

  it('gives every product at least one variant, with unique ids', () => {
    for (const product of products) {
      const ids = product.variants.map((variant) => variant.id)
      expect(ids.length, product.lot).toBeGreaterThan(0)
      expect(new Set(ids).size, product.lot).toBe(ids.length)
    }
  })

  it('points every image at a file under public', () => {
    for (const product of products) {
      expect(product.images.length, product.lot).toBeGreaterThan(0)
      for (const image of product.images) {
        expect(publicFiles, image).toContain(`/public${image}`)
      }
    }
  })
})
