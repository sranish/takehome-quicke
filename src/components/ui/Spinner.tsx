import { cx } from './cx'
import { VisuallyHidden } from './VisuallyHidden'

type SpinnerProps = {
  label?: string
  className?: string
}

export function Spinner({ label, className }: SpinnerProps) {
  const mark = (
    <span
      aria-hidden="true"
      className={cx(
        'inline-block size-3 shrink-0 animate-[spin_1.2s_linear_infinite] border-2 border-current',
        className,
      )}
    />
  )

  if (!label) return mark

  return (
    <span role="status" className="inline-flex items-center">
      {mark}
      <VisuallyHidden>{label}</VisuallyHidden>
    </span>
  )
}
