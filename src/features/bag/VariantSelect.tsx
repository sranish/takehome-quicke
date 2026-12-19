import { cx } from '@/components/ui/cx'
import { Icon } from '@/components/ui/Icon'
import type { Variant } from '@/domain/types'

type VariantSelectProps = {
  id: string
  label: string
  variants: Variant[]
  value: string
  invalid: boolean
  describedBy?: string
  onChange: (variant: Variant) => void
}

export function VariantSelect({
  id,
  label,
  variants,
  value,
  invalid,
  describedBy,
  onChange,
}: VariantSelectProps) {
  function handleChange(variantId: string) {
    const picked = variants.find((variant) => variant.id === variantId)
    if (picked) onChange(picked)
  }

  return (
    <div>
      <label htmlFor={id} className="label-mono mb-1.5 block">
        {label}
      </label>
      <div className="relative max-w-60">
        <select
          id={id}
          value={value}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(event) => handleChange(event.target.value)}
          className={cx(
            'block h-11 w-full appearance-none rounded-none border bg-panel pr-10 pl-3 text-[16px] text-ink',
            invalid ? 'border-alert' : 'border-line',
          )}
        >
          {variants.map((variant) => (
            <option key={variant.id} value={variant.id} disabled={!variant.inStock}>
              {variant.inStock ? variant.label : `${variant.label}, out of stock`}
            </option>
          ))}
        </select>
        <Icon
          name="chevron-down"
          size={16}
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
        />
      </div>
    </div>
  )
}
