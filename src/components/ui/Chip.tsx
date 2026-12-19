import type { ComponentProps } from 'react'
import { cx } from './cx'
import { VisuallyHidden } from './VisuallyHidden'

type ChipProps = Omit<ComponentProps<'button'>, 'disabled' | 'type'> & {
  selected: boolean
  outOfStock?: boolean
}

export function Chip({ selected, outOfStock = false, className, children, ...rest }: ChipProps) {
  return (
    <button
      {...rest}
      type="button"
      aria-pressed={selected}
      disabled={outOfStock}
      className={cx(
        'label-mono relative inline-flex h-11 min-w-11 items-center justify-center border px-3 transition-colors duration-120',
        outOfStock && 'cursor-not-allowed border-line-soft text-ink-3 line-through',
        !outOfStock && selected && 'border-line bg-ink text-ground',
        !outOfStock && !selected && 'border-line text-ink hover:bg-well',
        className,
      )}
    >
      {children}
      {outOfStock && (
        <>
          <VisuallyHidden>, out of stock</VisuallyHidden>
          <svg
            aria-hidden="true"
            className="absolute inset-0 size-full text-alert"
            preserveAspectRatio="none"
          >
            <line
              x1="0"
              y1="100%"
              x2="100%"
              y2="0"
              stroke="currentColor"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </>
      )}
    </button>
  )
}
