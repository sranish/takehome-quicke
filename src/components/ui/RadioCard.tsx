import type { ReactNode } from 'react'
import { cx } from './cx'

type RadioGroupProps = {
  legend: string
  children: ReactNode
  className?: string
}

export function RadioGroup({ legend, children, className }: RadioGroupProps) {
  return (
    <fieldset className={className}>
      <legend className="label-mono mb-3">{legend}</legend>
      {children}
    </fieldset>
  )
}

type RadioCardProps = {
  name: string
  value: string
  checked: boolean
  onChange: (value: string) => void
  title: string
  description?: string
  trailing?: ReactNode
  disabled?: boolean
  children?: ReactNode
}

export function RadioCard({
  name,
  value,
  checked,
  onChange,
  title,
  description,
  trailing,
  disabled = false,
  children,
}: RadioCardProps) {
  return (
    <div className="relative -mt-px border border-line first-of-type:mt-0 has-checked:bg-panel has-checked:shadow-[inset_0_0_0_1px_var(--color-ink)] has-focus-visible:z-10 has-focus-visible:focus-ring">
      <label
        className={cx(
          'relative flex min-h-14 items-start gap-3 p-4',
          disabled ? 'cursor-not-allowed' : 'cursor-pointer',
        )}
      >
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={() => onChange(value)}
          className={cx(
            'peer absolute inset-0 size-full opacity-0',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        />
        <span
          aria-hidden="true"
          className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line bg-ground after:hidden after:size-2.5 after:rounded-full after:bg-kapton after:outline after:outline-1 after:outline-ink peer-checked:after:block peer-disabled:border-line-soft peer-disabled:bg-well"
        />
        <span className="min-w-0 flex-1">
          <span className={cx('block font-semibold', disabled && 'text-ink-3')}>{title}</span>
          {description && (
            <span className="mt-0.5 block text-[14px] text-ink-2">{description}</span>
          )}
        </span>
        {trailing && <span className="shrink-0">{trailing}</span>}
      </label>
      {checked && children && <div className="border-t border-line-soft p-4">{children}</div>}
    </div>
  )
}
