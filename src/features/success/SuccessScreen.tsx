import { useState } from 'react'
import { useParams } from 'react-router'
import NotFound from '@/components/layout/NotFound'
import PageTitle from '@/components/layout/PageTitle'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { toast } from '@/components/ui/Toast'
import { cityLine, formatPhone, streetLine } from '@/domain/address'
import { formatINR } from '@/domain/money'
import { isCashOnDelivery, landingWindow, receiptFileName } from '@/domain/receipt'
import type { Order } from '@/domain/types'
import { useHeightVariable } from '@/hooks/useHeightVariable'
import { useOrders } from '@/store/orders'
import { Receipt } from './Receipt'
import { downloadReceipt, shareOrder } from './receiptActions'

export default function SuccessScreen() {
  const { orderId = '' } = useParams()
  const order = useOrders((state) =>
    Object.hasOwn(state.orders, orderId) ? state.orders[orderId] : null,
  )

  if (!order) {
    return (
      <NotFound
        title="No such order"
        body="No order with that number. Orders are filed in the browser that placed them, so one placed elsewhere will not turn up here."
        meta={orderId}
      />
    )
  }
  return <PlacedOrder order={order} />
}

function handleDownload(order: Order) {
  downloadReceipt(order)
  toast({ message: `Receipt saved as ${receiptFileName(order)}.` })
}

async function handleShare(order: Order) {
  const outcome = await shareOrder(order)
  if (outcome === 'copied') {
    toast({ message: 'Order summary copied. Paste it wherever it needs to go.' })
  }
  if (outcome === 'failed') {
    toast({ message: 'Sharing is blocked in this browser. Download the receipt and send that.' })
  }
}

function PlacedOrder({ order }: { order: Order }) {
  const bar = useHeightVariable<HTMLDivElement>('--toast-offset')
  const [now] = useState(() => new Date())
  const amount = formatINR(order.totals.payable)
  const landing = landingWindow(order, now)
  const { address } = order

  return (
    <div className="mx-auto max-w-content overflow-x-clip px-4 pb-44 sm:px-6 md:pb-20">
      <PageTitle
        index="05"
        label="Confirmed"
        title="Order placed"
        meta={
          <p role="status">
            {isCashOnDelivery(order)
              ? `Pay ${amount} in cash on delivery`
              : `Payment received, ${amount}`}
          </p>
        }
      />

      <div className="mt-8 grid gap-x-14 gap-y-12 md:mt-10 md:grid-cols-[3fr_2fr] md:items-start">
        <Receipt order={order} />

        <div className="flex flex-col gap-10 md:sticky md:top-[calc(var(--header-h)+24px)]">
          <section>
            <SectionLabel index="03">Landing</SectionLabel>
            <p className="display mt-5 text-[clamp(40px,4.6vw,60px)] font-black">
              {landing.headline}
            </p>
            <p className="label-mono mt-3 text-ink-2">{landing.detail}</p>
          </section>

          <section>
            <SectionLabel index="04">Deliver to</SectionLabel>
            <address className="mt-5 not-italic">
              <p className="flex items-baseline gap-3 font-semibold">
                {address.name}
                <span className="label-mono font-normal text-ink-2">{address.tag}</span>
              </p>
              <p className="mt-1 text-ink-2">
                {streetLine(address)}
                <br />
                {cityLine(address)}
              </p>
              <p className="mt-2 text-[14px] text-ink-2 tabular-nums">
                {formatPhone(address.phone)}
              </p>
            </address>
          </section>

          <div className="flex flex-col gap-3">
            <div className="hidden md:block">
              <ButtonLink to="/" size="lg" className="w-full">
                Continue shopping
                <Icon name="arrow-right" size={24} />
              </ButtonLink>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="ghost"
                className="flex-1 whitespace-nowrap"
                onClick={() => handleDownload(order)}
              >
                Download receipt
              </Button>
              <Button
                variant="ghost"
                className="flex-1 whitespace-nowrap"
                onClick={() => handleShare(order)}
              >
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div
        ref={bar}
        className="fixed inset-x-0 bottom-(--footer-h) z-30 border-t border-line bg-ground px-4 py-2 md:hidden"
      >
        <ButtonLink to="/" className="w-full">
          Continue shopping
          <Icon name="arrow-right" />
        </ButtonLink>
      </div>
    </div>
  )
}
