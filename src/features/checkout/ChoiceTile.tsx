import { cx } from '@/components/ui/cx'

type ChoiceTileProps = {
  name: string
  value: string
  checked: boolean
  onChange: (value: string) => void
  title: string
  detail?: string
  className?: string
}

export function ChoiceTile({
  name,
  value,
  checked,
  onChange,
  title,
  detail,
  className,
}: ChoiceTileProps) {
  return (
    <label
      className={cx(
        'relative flex min-h-12 cursor-pointer items-start gap-3 border border-line p-3 has-checked:bg-panel has-checked:shadow-[inset_0_0_0_1px_var(--color-ink)] has-focus-visible:focus-ring',
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="peer absolute inset-0 size-full cursor-pointer opacity-0"
      />
      <span
        aria-hidden="true"
        className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-line bg-ground after:hidden after:size-2.5 after:rounded-full after:bg-kapton after:outline after:outline-1 after:outline-ink peer-checked:after:block"
      />
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{title}</span>
        {detail && <span className="mt-0.5 block text-[14px] text-ink-2">{detail}</span>}
      </span>
    </label>
  )
}
