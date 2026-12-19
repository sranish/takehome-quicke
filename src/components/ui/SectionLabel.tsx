import type { ReactNode } from 'react'
import { cx } from './cx'

type SectionLabelProps = {
  index: string
  children: ReactNode
  as?: 'h2' | 'h3' | 'p'
  className?: string
}

export function SectionLabel({ index, children, as: Tag = 'h2', className }: SectionLabelProps) {
  return (
    <div className={cx('flex items-center gap-3', className)}>
      <Tag className="label-mono shrink-0 font-medium">
        {index} / {children}
      </Tag>
      <span aria-hidden="true" className="h-px flex-1 bg-line" />
    </div>
  )
}
