import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type WishlistState = {
  ids: string[]
  toggle: (id: string) => void
  has: (id: string) => boolean
}

function sanitiseIds(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((id): id is string => typeof id === 'string')
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const ids = get().ids
        set({ ids: ids.includes(id) ? ids.filter((saved) => saved !== id) : [...ids, id] })
      },
      has: (id) => get().ids.includes(id),
    }),
    {
      name: 'kessler.wishlist.v1',
      partialize: (state) => ({ ids: state.ids }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as { ids?: unknown }
        return { ...current, ids: sanitiseIds(saved.ids) }
      },
    },
  ),
)
