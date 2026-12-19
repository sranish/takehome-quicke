import type { ReactNode } from 'react'
import { LineThumb } from '@/components/order/LineThumb'
import { PriceManifest } from '@/components/order/PriceManifest'
import { IconButton } from '@/components/ui/IconButton'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Skeleton } from '@/components/ui/Skeleton'
import { toast } from '@/components/ui/Toast'
import { formatDateTime, formatDayMonth } from '@/domain/delivery'
import { formatINR } from '@/domain/money'
import { isCashOnDelivery, orderLineTotal } from '@/domain/receipt'
import type { Order, OrderLine, Product } from '@/domain/types'
import { useProducts } from '@/hooks/useProducts'
import { copyText } from './receiptActions'
import './receipt.css'

async function copyOrderId(id: string) {
  const copied = await copyText(id)
  toast({
    message: copied
      ? `Order number ${id} copied.`
      : 'Copying is blocked in this browser. Select the order number and copy it by hand.',
  })
}

function Stamp({ title, date }: { title: string; date: string }) {
  return (
    <div
      aria-hidden="true"
      className="receipt-stamp absolute top-1.5 -right-1.5 border-[3px] border-ink p-[3px] mix-blend-multiply sm:-right-4"
    >
      <div className="border border-ink px-3 pt-2 pb-1.5 text-center sm:px-4">
        <p className="display text-[34px] font-black sm:text-[50px]">{title}</p>
        <p className="label-mono mt-1 text-[9px] font-medium sm:text-[10px]">Kessler / {date}</p>
      </div>
    </div>
  )
}

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-7 items-center">
      <dt className="label-mono flex flex-1 items-baseline whitespace-nowrap after:leader">
        {label}
      </dt>
      <dd className="min-w-0 text-right font-medium [overflow-wrap:anywhere]">{children}</dd>
    </div>
  )
}

type LotRowProps = {
  line: OrderLine
  product: Product | undefined
  loading: boolean
}

function LotRow({ line, product, loading }: LotRowProps) {
  return (
    <li className="flex gap-4 border-b border-line-soft py-4 last:border-b-0">
      {product ? (
        <LineThumb src={product.images[0]} />
      ) : loading ? (
        <Skeleton className="aspect-4/5 w-14 shrink-0" />
      ) : (
        <span aria-hidden="true" className="chamfer-tr aspect-4/5 w-14 shrink-0 bg-well" />
      )}
      <div className="min-w-0 flex-1">
        <p className="label-mono text-ink-2">{line.lot}</p>
        <p className="mt-1 leading-snug font-medium">{line.name}</p>
        <p className="label-mono mt-1.5 text-ink-2">
          {line.variantLabel} / Qty {line.qty}
          {line.qty > 1 && ` / ${formatINR(line.price)} each`}
        </p>
      </div>
      <p className="display text-[26px] tabular-nums">{formatINR(orderLineTotal(line))}</p>
    </li>
  )
}

export function Receipt({ order }: { order: Order }) {
  const { status, products } = useProducts()
  const cash = isCashOnDelivery(order)
  const placedAt = new Date(order.placedAt)

  return (
    <article aria-labelledby="receipt-title" className="relative min-w-0">
      <div aria-hidden="true" className="hazard" />
      <div className="@container border-x border-line bg-panel px-4 pt-5 pb-7 sm:px-8 sm:pt-7 sm:pb-9">
        <h2 id="receipt-title" className="label-mono font-medium">
          Manifest
        </h2>
        <p className="label-mono mt-14 text-ink-2">{cash ? 'Due on delivery' : 'Amount paid'}</p>
        <p className="display mt-1.5 text-[clamp(60px,21cqw,136px)] font-black tabular-nums">
          {formatINR(order.totals.payable)}
        </p>

        <div className="receipt-rows">
          <dl className="mt-6 flex flex-col gap-1 border-t border-line pt-4">
            <MetaRow label="Order no">
              <span className="flex items-center justify-end gap-1.5">
                <span className="font-mono text-[14px] tracking-[0.06em]">{order.id}</span>
                <IconButton
                  icon="copy"
                  aria-label="Copy order number"
                  className="-mr-3"
                  onClick={() => copyOrderId(order.id)}
                />
              </span>
            </MetaRow>
            <MetaRow label={cash ? 'Pay with' : 'Paid with'}>{order.methodLabel}</MetaRow>
            <MetaRow label="Placed">
              <time dateTime={order.placedAt}>{formatDateTime(placedAt)}</time>
            </MetaRow>
          </dl>

          <SectionLabel index="01" as="h3" className="mt-9">
            Lots
          </SectionLabel>
          <ul>
            {order.lines.map((line) => (
              <LotRow
                key={line.productId + line.variantLabel}
                line={line}
                product={products.find((product) => product.id === line.productId)}
                loading={status === 'loading'}
              />
            ))}
          </ul>

          <SectionLabel index="02" as="h3" className="mt-5 mb-5">
            <span id="receipt-totals">Totals</span>
          </SectionLabel>
          <PriceManifest
            compact
            headingId="receipt-totals"
            snapshot={{ totals: order.totals, couponCode: order.couponCode }}
          />
        </div>
      </div>
      <div aria-hidden="true" className="receipt-tear" />
      <Stamp title={cash ? 'Order placed' : 'Paid'} date={formatDayMonth(placedAt)} />
    </article>
  )
}
