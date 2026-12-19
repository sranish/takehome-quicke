import { LineThumb } from '@/components/order/LineThumb'
import { cx } from '@/components/ui/cx'
import { formatINR } from '@/domain/money'
import type { DetailedLine } from '@/domain/types'

type OrderLinesProps = {
  lines: DetailedLine[]
  className?: string
}

export function OrderLines({ lines, className }: OrderLinesProps) {
  return (
    <ul className={cx('divide-y divide-line-soft', className)}>
      {lines.map(({ line, product, variant, lineTotal }) => (
        <li key={`${line.productId}:${line.variantId}`} className="flex gap-3 py-2.5">
          <LineThumb src={product.images[0]} />
          <div className="min-w-0 flex-1">
            <p className="label-mono text-ink-2">{product.lot}</p>
            <p className="mt-1 leading-snug font-medium">{product.name}</p>
            <p className="mt-0.5 text-[14px] text-ink-2">
              {variant.label} · Qty {line.qty}
            </p>
          </div>
          <p className="font-medium tabular-nums">{formatINR(lineTotal)}</p>
        </li>
      ))}
    </ul>
  )
}
