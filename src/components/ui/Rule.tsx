import { cx } from './cx'

type RuleProps = {
  soft?: boolean
  className?: string
}

export function Rule({ soft = false, className }: RuleProps) {
  return (
    <hr className={cx('border-0 border-t', soft ? 'border-line-soft' : 'border-line', className)} />
  )
}
