import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { savedAddresses } from '@/data/addresses'
import { EXPRESS_SLOT_ID } from '@/domain/delivery'
import type { Address, NewAddress, PaymentMethodType } from '@/domain/types'

type CheckoutState = {
  addresses: Address[]
  selectedAddressId: string
  slotId: string
  lastMethod: PaymentMethodType | null
  addAddress: (address: NewAddress) => void
  selectAddress: (id: string) => void
  setSlot: (id: string) => void
  setLastMethod: (method: PaymentMethodType) => void
}

export const useCheckout = create<CheckoutState>()(
  persist(
    (set, get) => ({
      addresses: savedAddresses,
      selectedAddressId: savedAddresses[0].id,
      slotId: EXPRESS_SLOT_ID,
      lastMethod: null,

      addAddress: (address) => {
        const id = `addr-${Date.now()}`
        set({ addresses: [...get().addresses, { ...address, id }], selectedAddressId: id })
      },
      selectAddress: (id) => {
        if (get().addresses.some((address) => address.id === id)) set({ selectedAddressId: id })
      },
      setSlot: (id) => set({ slotId: id }),
      setLastMethod: (method) => set({ lastMethod: method }),
    }),
    {
      name: 'kessler.checkout.v1',
      partialize: (state) => ({
        addresses: state.addresses,
        selectedAddressId: state.selectedAddressId,
        lastMethod: state.lastMethod,
      }),
    },
  ),
)
