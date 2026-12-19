import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { formatINR } from '@/domain/money'
import { MAX_QTY } from '@/domain/pricing'
import type { Product } from '@/domain/types'

type VariantPickerProps = {
  product: Product
  variantId: string | null
  qtyInBag: number
  onSelect: (variantId: string) => void
  onConfirm: () => void
}

function bagNote(qtyInBag: number): string {
  if (qtyInBag === 0) return ''
  if (qtyInBag >= MAX_QTY) return `${qtyInBag} in the bag. That is the limit.`
  return `${qtyInBag} of this already in the bag.`
}

export function VariantPicker({
  product,
  variantId,
  qtyInBag,
  onSelect,
  onConfirm,
}: VariantPickerProps) {
  const kind = product.variantLabel.toLowerCase()

  return (
    <div>
      <p className="label-mono text-ink-2">{product.lot}</p>
      <p className="mt-1 line-clamp-2 font-medium leading-snug">{product.name}</p>

      <div role="group" aria-label={product.variantLabel} className="mt-4">
        <p aria-hidden="true" className="label-mono mb-2 font-medium">
          {product.variantLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          {product.variants.map((variant) => (
            <Chip
              key={variant.id}
              selected={variant.id === variantId}
              outOfStock={!variant.inStock}
              onClick={() => onSelect(variant.id)}
            >
              {variant.label}
            </Chip>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="mt-3 min-h-[1lh] text-[14px] text-ink-2">
        {bagNote(qtyInBag)}
      </p>

      <Button className="mt-3 w-full" disabled={variantId === null} onClick={onConfirm}>
        {variantId === null ? (
          `Choose ${kind}`
        ) : (
          <>
            Add to bag
            <span className="tabular-nums">{formatINR(product.price)}</span>
          </>
        )}
      </Button>
    </div>
  )
}
