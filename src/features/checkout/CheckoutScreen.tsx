import { useEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Navigate, useNavigate } from 'react-router'
import PageTitle from '@/components/layout/PageTitle'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/Toast'
import { VisuallyHidden } from '@/components/ui/VisuallyHidden'
import type { Order, PaymentMethodType } from '@/domain/types'
import { useProducts } from '@/hooks/useProducts'
import { useTotals } from '@/hooks/useTotals'
import { useBag } from '@/store/bag'
import { useCheckout } from '@/store/checkout'
import { useOrders } from '@/store/orders'
import { CheckoutFlow } from './CheckoutFlow'

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-content px-4 pb-16 sm:px-6">
      <PageTitle calm index="04" label="Checkout" title="Settlement" />
      {children}
    </div>
  )
}

function OutOfStockRedirect() {
  useEffect(() => {
    toast({ message: 'A lot in the bag is out of stock. Change or remove it to check out.' })
  }, [])

  return <Navigate to="/bag" replace />
}

export default function CheckoutScreen() {
  const { status, lines, totals, coupon } = useTotals()
  const { retry } = useProducts()
  const savedLineCount = useBag((state) => state.lines.length)
  const clearBag = useBag((state) => state.clear)
  const saveOrder = useOrders((state) => state.save)
  const setLastMethod = useCheckout((state) => state.setLastMethod)
  const navigate = useNavigate()
  const [orderPlaced, setOrderPlaced] = useState(false)

  function handlePaid(order: Order, method: PaymentMethodType) {
    flushSync(() => setOrderPlaced(true))
    saveOrder(order)
    setLastMethod(method)
    clearBag()
    navigate(`/order/${order.id}`, { replace: true })
  }

  if (orderPlaced) {
    return (
      <Frame>
        <p role="status" className="mt-8 font-medium">
          Payment received. Opening the receipt.
        </p>
      </Frame>
    )
  }

  if (savedLineCount === 0) return <Navigate to="/bag" replace />

  if (status === 'loading') {
    return (
      <Frame>
        <VisuallyHidden>Loading checkout</VisuallyHidden>
        <div className="md:grid md:grid-cols-[minmax(0,62fr)_minmax(0,38fr)]">
          <div className="flex max-w-[680px] flex-col gap-4 pt-10 md:pr-10">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-24" />
            <Skeleton className="mt-8 h-3 w-40" />
            <Skeleton className="h-40" />
            <Skeleton className="mt-8 h-3 w-40" />
            <Skeleton className="h-56" />
          </div>
          <div className="hidden flex-col gap-4 border-l border-line pt-10 pl-10 md:flex">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="mt-4 h-14" />
          </div>
        </div>
      </Frame>
    )
  }

  if (status === 'error') {
    return (
      <Frame>
        <h2 className="display mt-8 text-[clamp(28px,5vw,40px)]">The catalogue did not load.</h2>
        <p className="mt-3 max-w-[44ch] text-ink-2">
          The bag is still saved on this device. Nothing has been charged.
        </p>
        <Button variant="ink" className="mt-6" onClick={retry}>
          Try again
        </Button>
      </Frame>
    )
  }

  if (lines.length === 0) return <Navigate to="/bag" replace />

  if (lines.some((detailed) => !detailed.variant.inStock)) return <OutOfStockRedirect />

  return (
    <CheckoutFlow
      lines={lines}
      totals={totals}
      couponCode={coupon ? coupon.code : null}
      onPaid={handlePaid}
    />
  )
}
