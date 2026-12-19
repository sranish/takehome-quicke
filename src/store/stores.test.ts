import { beforeEach, describe, expect, it } from 'vitest'
import { savedAddresses } from '@/data/addresses'
import { useCheckout } from './checkout'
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
})
