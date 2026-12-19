import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import AppShell from '@/components/layout/AppShell'
import BagScreen from '@/features/bag/BagScreen'
import CheckoutScreen from '@/features/checkout/CheckoutScreen'
import CouponsScreen from '@/features/coupons/CouponsScreen'
import ListingScreen from '@/features/listing/ListingScreen'
import NotFoundScreen from '@/features/NotFoundScreen'
import SuccessScreen from '@/features/success/SuccessScreen'

const KitScreen = import.meta.env.DEV ? lazy(() => import('@/features/dev/KitScreen')) : null

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<ListingScreen />} />
        <Route path="bag" element={<BagScreen />} />
        <Route path="bag/coupons" element={<CouponsScreen />} />
        <Route path="checkout" element={<CheckoutScreen />} />
        <Route path="order/:orderId" element={<SuccessScreen />} />
        {KitScreen && (
          <Route
            path="dev/kit"
            element={
              <Suspense fallback={null}>
                <KitScreen />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<NotFoundScreen />} />
      </Route>
    </Routes>
  )
}
