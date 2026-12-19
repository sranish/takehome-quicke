import { useId, type ComponentProps, type ReactNode } from 'react'
import { cx } from './cx'

type FieldProps = Omit<ComponentProps<'input'>, 'className'> & {
  label: string
  hint?: string
  error?: string
  trailing?: ReactNode
  className?: string
}

export function Field({ label, hint, error, trailing, id, className, ...input }: FieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const describedBy = error ? errorId : hint ? hintId : undefined

  return (
    <div className={className}>
      <label htmlFor={inputId} className="label-mono mb-2 block">
        {label}
      </label>
      <div className="relative">
        <input
          {...input}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx(
            'block h-12 w-full border bg-panel px-3 text-[16px] text-ink placeholder:text-ink-3',
            error ? 'border-alert' : 'border-line',
            trailing ? 'pr-16' : undefined,
          )}
        />
        {trailing && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            {trailing}
          </span>
        )}
      </div>
      {error ? (
        <p id={errorId} className="mt-2 flex items-start gap-2 text-[14px] text-alert">
          <span aria-hidden="true" className="label-mono mt-px bg-alert px-1 py-0.5 text-panel">
            Err
          </span>
          {error}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="mt-2 text-[14px] text-ink-2">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
