import { cx } from './cx'

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cx('skeleton relative block bg-well', className)} />
}
