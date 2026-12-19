import { useId, type ComponentProps } from 'react'
import { cx } from '@/components/ui/cx'
import { Icon } from '@/components/ui/Icon'

type SelectFieldProps = Omit<ComponentProps<'select'>, 'className'> & {
  label: string
  error?: string
  className?: string
}

export function SelectField({ label, error, className, children, ...select }: SelectFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={className}>
      <label htmlFor={id} className="label-mono mb-2 block">
        {label}
      </label>
      <div className="relative">
        <select
          {...select}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cx(
            'block h-12 w-full appearance-none border bg-panel pr-10 pl-3 text-[16px] text-ink',
            error ? 'border-alert' : 'border-line',
          )}
        >
          {children}
        </select>
        <Icon
          name="chevron-down"
          size={16}
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
        />
      </div>
      {error && (
        <p id={errorId} className="mt-2 flex items-start gap-2 text-[14px] text-alert">
          <span aria-hidden="true" className="label-mono mt-px bg-alert px-1 py-0.5 text-panel">
            Err
          </span>
          {error}
        </p>
      )}
    </div>
  )
}
