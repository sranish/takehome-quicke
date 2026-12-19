import { discountPercent, formatINR } from '@/domain/money'
import { cx } from './cx'
import { VisuallyHidden } from './VisuallyHidden'

type Size = 'sm' | 'md' | 'lg'

type PriceProps = {
  price: number
  mrp: number
  size?: Size
  className?: string
}

const priceSizes: Record<Size, string> = {
  sm: 'text-[24px]',
  md: 'text-[34px]',
  lg: 'text-[64px]',
}

const mrpSizes: Record<Size, string> = {
  sm: 'text-[14px]',
  md: 'text-[15px]',
  lg: 'text-[18px]',
}

const gaps: Record<Size, string> = {
  sm: 'gap-x-2',
  md: 'gap-x-2.5',
  lg: 'gap-x-4',
}

export function Price({ price, mrp, size = 'md', className }: PriceProps) {
  const percent = discountPercent(mrp, price)

  return (
    <div className={cx('flex flex-wrap items-baseline gap-y-1', gaps[size], className)}>
      <span className={cx('display tabular-nums', priceSizes[size])}>{formatINR(price)}</span>
      {percent > 0 && (
        <>
          <s className={cx('text-ink-3 tabular-nums', mrpSizes[size])}>
            <VisuallyHidden>MRP was </VisuallyHidden>
            {formatINR(mrp)}
          </s>
          <span className="label-mono self-center bg-kapton px-1.5 py-1 font-semibold text-ink">
            <span aria-hidden="true">−{percent}%</span>
            <VisuallyHidden>{percent}% off</VisuallyHidden>
          </span>
        </>
      )}
    </div>
  )
}
