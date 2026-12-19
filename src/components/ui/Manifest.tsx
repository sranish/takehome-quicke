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
  value: ReactNode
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
  compact?: boolean
}

export function ManifestTotal({ label, value, compact = false }: ManifestTotalProps) {
  return (
    <div className="relative mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-line pt-4 before:absolute before:inset-x-0 before:top-[3px] before:border-t before:border-line">
      <dt className={cx('display whitespace-nowrap', compact ? 'text-[18px]' : 'text-[22px]')}>
        {label}
      </dt>
      <dd className={cx('display ml-auto tabular-nums', compact ? 'text-[32px]' : 'text-[44px]')}>
        {value}
      </dd>
    </div>
  )
}
