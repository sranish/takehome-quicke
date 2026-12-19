import { beforeEach, describe, expect, it } from 'vitest'
import { makeProduct } from '@/domain/fixtures'
import { selectCount, useBag } from './bag'

const KEY = 'kessler.bag.v1'

function lines() {
  return useBag.getState().lines
}

describe('bag store', () => {
  beforeEach(() => {
    useBag.getState().clear()
    localStorage.clear()
  })

  it('adds a new line with a quantity of 1 by default', () => {
    useBag.getState().add('a', 's')
    expect(lines()).toEqual([{ productId: 'a', variantId: 's', qty: 1 }])
  })

  it('merges a repeat add into the existing line', () => {
    useBag.getState().add('a', 's')
    useBag.getState().add('a', 's', 2)
    expect(lines()).toEqual([{ productId: 'a', variantId: 's', qty: 3 }])
  })

  it('keeps different variants of one product as separate lines', () => {
    useBag.getState().add('a', 's')
    useBag.getState().add('a', 'l')
    expect(lines()).toHaveLength(2)
  })

  it('caps a line at 10 however it gets there', () => {
    useBag.getState().add('a', 's', 25)
    expect(lines()[0].qty).toBe(10)
    useBag.getState().add('a', 's', 3)
    expect(lines()[0].qty).toBe(10)
  })

  it('clamps setQty between 1 and 10', () => {
    useBag.getState().add('a', 's')
    useBag.getState().setQty('a', 's', 0)
    expect(lines()[0].qty).toBe(1)
    useBag.getState().setQty('a', 's', 99)
    expect(lines()[0].qty).toBe(10)
    useBag.getState().setQty('a', 's', 4)
    expect(lines()[0].qty).toBe(4)
  })

  it('changes a variant in place when the target is not in the bag', () => {
    useBag.getState().add('a', 's', 2)
    useBag.getState().add('b', 's')
    useBag.getState().changeVariant('a', 's', 'l')
    expect(lines()).toEqual([
      { productId: 'a', variantId: 'l', qty: 2 },
      { productId: 'b', variantId: 's', qty: 1 },
    ])
  })

  it('merges two lines when the variant changes to one already in the bag', () => {
    useBag.getState().add('a', 's', 2)
    useBag.getState().add('b', 's')
    useBag.getState().add('a', 'l', 3)
    useBag.getState().changeVariant('a', 's', 'l')
    expect(lines()).toEqual([
      { productId: 'a', variantId: 'l', qty: 5 },
      { productId: 'b', variantId: 's', qty: 1 },
    ])
  })

  it('caps a variant merge at 10', () => {
    useBag.getState().add('a', 's', 7)
    useBag.getState().add('a', 'l', 6)
    useBag.getState().changeVariant('a', 's', 'l')
    expect(lines()).toEqual([{ productId: 'a', variantId: 'l', qty: 10 }])
  })

  it('ignores a variant change for a line that is not there', () => {
    useBag.getState().add('a', 's')
    useBag.getState().changeVariant('a', 'l', 's')
    useBag.getState().changeVariant('a', 's', 's')
    expect(lines()).toEqual([{ productId: 'a', variantId: 's', qty: 1 }])
  })

  it('removes a line and puts it back where it was', () => {
    useBag.getState().add('a', 's')
    useBag.getState().add('b', 's', 4)
    useBag.getState().add('c', 's')

    const removed = useBag.getState().remove('b', 's')
    expect(removed).toEqual({ line: { productId: 'b', variantId: 's', qty: 4 }, index: 1 })
    expect(lines().map((line) => line.productId)).toEqual(['a', 'c'])

    useBag.getState().restore(removed!.line, removed!.index)
    expect(lines()).toEqual([
      { productId: 'a', variantId: 's', qty: 1 },
      { productId: 'b', variantId: 's', qty: 4 },
      { productId: 'c', variantId: 's', qty: 1 },
    ])
  })

  it('returns null when removing a line that is not there', () => {
    expect(useBag.getState().remove('a', 's')).toBeNull()
  })

  it('merges a restored line when the same line was added again meanwhile', () => {
    useBag.getState().add('a', 's', 4)
    const removed = useBag.getState().remove('a', 's')
    useBag.getState().add('a', 's', 8)
    useBag.getState().restore(removed!.line, removed!.index)
    expect(lines()).toEqual([{ productId: 'a', variantId: 's', qty: 10 }])
  })

  it('stores the coupon code trimmed and upper case, and removes it', () => {
    useBag.getState().applyCoupon(' salvage200 ')
    expect(useBag.getState().couponCode).toBe('SALVAGE200')
    useBag.getState().removeCoupon()
    expect(useBag.getState().couponCode).toBeNull()
  })

  it('clears lines and coupon together', () => {
    useBag.getState().add('a', 's')
    useBag.getState().applyCoupon('SALVAGE200')
    useBag.getState().clear()
    expect(lines()).toEqual([])
    expect(useBag.getState().couponCode).toBeNull()
  })

  it('counts units, not lines', () => {
    useBag.getState().add('a', 's', 2)
    useBag.getState().add('b', 'l', 3)
    expect(selectCount(useBag.getState())).toBe(5)
  })

  it('drops lines whose product or variant has left the catalogue', () => {
    useBag.getState().add('a', 's')
    useBag.getState().add('a', 'xxl')
    useBag.getState().add('gone', 's')
    useBag.getState().dropMissing([makeProduct('a', 500)])
    expect(lines()).toEqual([{ productId: 'a', variantId: 's', qty: 1 }])
  })

  it('persists lines and coupon code only', () => {
    useBag.getState().add('a', 's', 2)
    useBag.getState().applyCoupon('ORBIT10')
    expect(JSON.parse(localStorage.getItem(KEY)!).state).toEqual({
      lines: [{ productId: 'a', variantId: 's', qty: 2 }],
      couponCode: 'ORBIT10',
    })
  })

  it('cleans up tampered storage on rehydrate', async () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        version: 0,
        state: {
          lines: [
            { productId: 'a', variantId: 's', qty: 500 },
            { productId: 'b', variantId: 's', qty: -2 },
            { productId: 'c', variantId: 's', qty: '3' },
            { productId: 'd', qty: 1 },
            { productId: 'a', variantId: 's', qty: 4, extra: true },
            null,
            'junk',
          ],
          couponCode: 42,
        },
      }),
    )
    await useBag.persist.rehydrate()
    expect(lines()).toEqual([
      { productId: 'a', variantId: 's', qty: 10 },
      { productId: 'b', variantId: 's', qty: 1 },
    ])
    expect(useBag.getState().couponCode).toBeNull()
  })

  it('starts empty when stored lines are not a list', async () => {
    localStorage.setItem(KEY, JSON.stringify({ version: 0, state: { lines: 'nope' } }))
    await useBag.persist.rehydrate()
    expect(lines()).toEqual([])
  })
})
