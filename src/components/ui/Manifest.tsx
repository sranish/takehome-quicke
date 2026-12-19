import type { ReactNode } from 'react'
import { cx } from './cx'

type ManifestProps = {
  children: ReactNode
  className?: string
}

export function Manifest({ children, className }: ManifestProps) {
  return <dl className={cx('flex flex-col gap-3', className)}>{children}</dl>
}

type ManifestRowProps = {
  label: string
  value: string
  tone?: 'plain' | 'saving' | 'strong'
}

export function ManifestRow({ label, value, tone = 'plain' }: ManifestRowProps) {
  return (
    <div className="flex items-baseline">
      <dt className="label-mono flex flex-1 items-baseline after:leader">{label}</dt>
      <dd
        className={cx(
          'tabular-nums',
          tone === 'saving' && 'bg-kapton px-1 font-medium',
          tone === 'strong' && 'font-semibold',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

type ManifestTotalProps = {
  label: string
  value: string
}

export function ManifestTotal({ label, value }: ManifestTotalProps) {
  return (
    <div className="relative mt-1 flex items-baseline justify-between border-t border-line pt-4 before:absolute before:inset-x-0 before:top-[3px] before:border-t before:border-line">
      <dt className="display text-[22px]">{label}</dt>
      <dd className="display text-[44px] tabular-nums">{value}</dd>
    </div>
  )
}
