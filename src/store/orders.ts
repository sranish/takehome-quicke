import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { isOrder } from '@/domain/order'
import type { Order } from '@/domain/types'

type OrdersState = {
  orders: Record<string, Order>
  save: (order: Order) => void
}

function sanitiseOrders(value: unknown): Record<string, Order> {
  if (typeof value !== 'object' || value === null) return {}
  const valid = Object.values(value).filter(isOrder)
  return Object.fromEntries(valid.map((order) => [order.id, order]))
}

export const useOrders = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: {},
      save: (order) => set({ orders: { ...get().orders, [order.id]: order } }),
    }),
    {
      name: 'kessler.orders.v1',
      partialize: (state) => ({ orders: state.orders }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as { orders?: unknown }
        return { ...current, orders: sanitiseOrders(saved.orders) }
      },
    },
  ),
)
