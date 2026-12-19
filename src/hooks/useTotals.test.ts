import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeProduct } from '@/domain/fixtures'
import { useBag } from '@/store/bag'
import { useTotals } from './useTotals'

vi.mock('@/api/catalogue', () => ({
  fetchProducts: () => Promise.resolve([makeProduct('a', 600), makeProduct('b', 900)]),
}))

describe('useTotals', () => {
  beforeEach(() => {
    useBag.getState().clear()
  })

  it('prices the bag, pauses a coupon below its minimum and revives it by itself', async () => {
    useBag.getState().add('a', 's')
    useBag.getState().add('gone', 's', 3)
    useBag.getState().applyCoupon('SALVAGE200')

    const { result } = renderHook(() => useTotals())
    await waitFor(() => expect(result.current.status).toBe('ready'))

    expect(useBag.getState().lines).toEqual([{ productId: 'a', variantId: 's', qty: 1 }])
    expect(result.current.lines).toHaveLength(1)
    expect(result.current.coupon?.code).toBe('SALVAGE200')
    expect(result.current.couponState).toEqual({
      status: 'unavailable',
      reason: 'Add ₹899 more to unlock',
      shortfall: 899,
    })
    expect(result.current.totals).toMatchObject({
      subtotal: 600,
      couponDiscount: 0,
      deliveryFee: 49,
      freeDeliveryGap: 399,
      payable: 649,
      totalSavings: 600,
    })

    act(() => useBag.getState().add('b', 's'))

    expect(result.current.couponState).toEqual({ status: 'available', discount: 200 })
    expect(result.current.totals).toMatchObject({
      subtotal: 1500,
      couponDiscount: 200,
      deliveryFee: 0,
      freeDeliveryGap: 0,
      payable: 1300,
      totalSavings: 1700,
    })
  })

  it('has no coupon state without a coupon or with an unknown code', async () => {
    const { result } = renderHook(() => useTotals())
    await waitFor(() => expect(result.current.status).toBe('ready'))
    expect(result.current.coupon).toBeNull()
    expect(result.current.couponState).toBeNull()

    act(() => useBag.getState().applyCoupon('NOSUCHCODE'))
    expect(result.current.coupon).toBeNull()
    expect(result.current.totals.couponDiscount).toBe(0)
  })
})
