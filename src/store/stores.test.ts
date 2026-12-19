import { beforeEach, describe, expect, it } from 'vitest'
import { savedAddresses } from '@/data/addresses'
import { getDeliverySlots } from '@/domain/delivery'
import { buildOrder } from '@/domain/order'
import { computeTotals } from '@/domain/pricing'
import { makeLines, NOW } from '@/test/fixtures'
import { useCheckout } from './checkout'
import { useOrders } from './orders'
import { useWishlist } from './wishlist'

describe('wishlist store', () => {
  beforeEach(() => {
    useWishlist.setState({ ids: [] })
  })

  it('toggles a product in and out', () => {
    useWishlist.getState().toggle('a')
    expect(useWishlist.getState().has('a')).toBe(true)
    useWishlist.getState().toggle('a')
    expect(useWishlist.getState().has('a')).toBe(false)
    expect(useWishlist.getState().ids).toEqual([])
  })
})

describe('checkout store', () => {
  beforeEach(() => {
    localStorage.clear()
    useCheckout.setState({
      addresses: savedAddresses,
      selectedAddressId: savedAddresses[0].id,
      slotId: 'express',
      lastMethod: null,
    })
  })

  it('starts with the saved addresses, the first selected, and the express slot', () => {
    const state = useCheckout.getState()
    expect(state.addresses).toHaveLength(2)
    expect(state.selectedAddressId).toBe('addr-home')
    expect(state.slotId).toBe('express')
  })

  it('adds an address and selects it', () => {
    useCheckout.getState().addAddress({
      name: 'Ira Venkataraman',
      phone: '9845012736',
      line1: '7, Harbour Lane',
      line2: 'Fort Kochi',
      city: 'Kochi',
      state: 'Kerala',
      pincode: '682001',
      tag: 'Home',
    })
    const state = useCheckout.getState()
    expect(state.addresses).toHaveLength(3)
    expect(state.addresses[2].line1).toBe('7, Harbour Lane')
    expect(state.selectedAddressId).toBe(state.addresses[2].id)
  })

  it('ignores selecting an address that does not exist', () => {
    useCheckout.getState().selectAddress('addr-work')
    expect(useCheckout.getState().selectedAddressId).toBe('addr-work')
    useCheckout.getState().selectAddress('addr-moon')
    expect(useCheckout.getState().selectedAddressId).toBe('addr-work')
  })

  it('persists the method type but never the slot', () => {
    useCheckout.getState().setSlot('day1-morning')
    useCheckout.getState().setLastMethod('card')
    const stored = JSON.parse(localStorage.getItem('kessler.checkout.v1')!).state
    expect(stored.lastMethod).toBe('card')
    expect(Object.keys(stored).sort()).toEqual(['addresses', 'lastMethod', 'selectedAddressId'])
  })

  it('falls back to the saved addresses when stored ones are damaged', async () => {
    for (const addresses of [[], null, 'nope', [{ id: 'a' }]]) {
      localStorage.setItem(
        'kessler.checkout.v1',
        JSON.stringify({ version: 0, state: { addresses, selectedAddressId: 'a' } }),
      )
      await useCheckout.persist.rehydrate()
      expect(useCheckout.getState().addresses).toEqual(savedAddresses)
      expect(useCheckout.getState().selectedAddressId).toBe('addr-home')
    }
  })

  it('keeps valid stored addresses and drops the rest', async () => {
    const extra = { ...savedAddresses[1], id: 'addr-new' }
    localStorage.setItem(
      'kessler.checkout.v1',
      JSON.stringify({
        version: 0,
        state: {
          addresses: [savedAddresses[0], { id: 'broken' }, extra],
          selectedAddressId: 'addr-new',
          lastMethod: 'card',
        },
      }),
    )
    await useCheckout.persist.rehydrate()
    const state = useCheckout.getState()
    expect(state.addresses).toEqual([savedAddresses[0], extra])
    expect(state.selectedAddressId).toBe('addr-new')
    expect(state.lastMethod).toBe('card')
    expect(state.slotId).toBe('express')
  })

  it('selects the first address when the stored selection is gone', async () => {
    localStorage.setItem(
      'kessler.checkout.v1',
      JSON.stringify({
        version: 0,
        state: { addresses: savedAddresses, selectedAddressId: 'addr-moon' },
      }),
    )
    await useCheckout.persist.rehydrate()
    expect(useCheckout.getState().selectedAddressId).toBe('addr-home')
  })

  it('forgets a stored payment method it does not know', async () => {
    localStorage.setItem(
      'kessler.checkout.v1',
      JSON.stringify({ version: 0, state: { addresses: savedAddresses, lastMethod: 'bitcoin' } }),
    )
    await useCheckout.persist.rehydrate()
    expect(useCheckout.getState().lastMethod).toBeNull()
  })
})

describe('orders store', () => {
  const KEY = 'kessler.orders.v1'
  const lines = makeLines([{ price: 600, qty: 2 }])
  const order = buildOrder({
    id: 'KSL-7H2K9P',
    lines,
    totals: computeTotals(lines, null, NOW),
    couponCode: null,
    methodLabel: 'UPI, ira@ybl',
    address: savedAddresses[0],
    slot: getDeliverySlots(NOW)[0],
    now: NOW,
  })

  beforeEach(() => {
    localStorage.clear()
    useOrders.setState({ orders: {} })
  })

  it('saves an order under its id and keeps earlier ones', () => {
    useOrders.getState().save(order)
    useOrders.getState().save({ ...order, id: 'KSL-2SRBLC' })
    expect(Object.keys(useOrders.getState().orders)).toEqual(['KSL-7H2K9P', 'KSL-2SRBLC'])
  })

  it('keeps only whole orders on rehydrate', async () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        version: 0,
        state: { orders: { [order.id]: order, 'KSL-AAAAAA': {}, 'KSL-BBBBBB': 'junk' } },
      }),
    )
    await useOrders.persist.rehydrate()
    expect(useOrders.getState().orders).toEqual({ [order.id]: order })
  })

  it('starts empty when stored orders are not a record', async () => {
    for (const orders of [null, 'nope', 7]) {
      localStorage.setItem(KEY, JSON.stringify({ version: 0, state: { orders } }))
      await useOrders.persist.rehydrate()
      expect(useOrders.getState().orders).toEqual({})
    }
  })

  it('picks up an order written by another tab', async () => {
    useOrders.getState().save(order)
    const other = { ...order, id: 'KSL-N5YX6Z' }
    localStorage.setItem(
      KEY,
      JSON.stringify({ version: 0, state: { orders: { [order.id]: order, [other.id]: other } } }),
    )
    await useOrders.persist.rehydrate()
    useOrders.getState().save({ ...order, id: 'KSL-2SRBLC' })
    expect(Object.keys(useOrders.getState().orders)).toEqual([
      'KSL-7H2K9P',
      'KSL-N5YX6Z',
      'KSL-2SRBLC',
    ])
  })
})
