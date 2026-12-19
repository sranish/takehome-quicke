import { cx } from './cx'
import { Icon } from './Icon'

type StepperProps = {
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
  label: string
}

const step = 'grid size-11 place-items-center transition-colors duration-120'

export function Stepper({ value, min = 1, max = 10, onChange, label }: StepperProps) {
  const atMin = value <= min
  const atMax = value >= max

  return (
    <div role="group" aria-label={label} className="inline-flex border border-line bg-panel">
      <button
        type="button"
        aria-label="Decrease quantity"
        aria-disabled={atMin}
        onClick={() => !atMin && onChange(value - 1)}
        className={cx(step, atMin ? 'cursor-not-allowed bg-well text-ink-3' : 'hover:bg-well')}
      >
        <Icon name="minus" size={16} />
      </button>
      <output
        aria-live="polite"
        className="grid min-w-11 place-items-center border-x border-line px-1 font-mono text-[13px] font-medium tabular-nums"
      >
        {value}
      </output>
      <button
        type="button"
        aria-label="Increase quantity"
        aria-disabled={atMax}
        onClick={() => !atMax && onChange(value + 1)}
        className={cx(step, atMax ? 'cursor-not-allowed bg-well text-ink-3' : 'hover:bg-well')}
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  )
}
