import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Order } from '@/domain/types'

type OrdersState = {
  orders: Record<string, Order>
  save: (order: Order) => void
}

export const useOrders = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: {},
      save: (order) => set({ orders: { ...get().orders, [order.id]: order } }),
    }),
    { name: 'kessler.orders.v1' },
  ),
)
