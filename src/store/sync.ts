import { useBag } from './bag'
import { useCheckout } from './checkout'
import { useOrders } from './orders'
import { useWishlist } from './wishlist'

const stores = [useBag, useWishlist, useCheckout, useOrders]

export function syncStoresAcrossTabs() {
  window.addEventListener('storage', (event) => {
    for (const store of stores) {
      const changed = event.key === null || event.key === store.persist.getOptions().name
      if (changed) void store.persist.rehydrate()
    }
  })
}
