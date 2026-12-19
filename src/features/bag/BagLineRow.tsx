import { LineThumb } from '@/components/order/LineThumb'
import { Button } from '@/components/ui/Button'
import { Stepper } from '@/components/ui/Stepper'
import { VisuallyHidden } from '@/components/ui/VisuallyHidden'
import { discountPercent, formatINR } from '@/domain/money'
import { MAX_QTY } from '@/domain/pricing'
import type { DetailedLine } from '@/domain/types'
import { useBag } from '@/store/bag'
import { changeVariant, removeLine, saveForLater, variantSelectId } from './bagActions'
import { VariantSelect } from './VariantSelect'

export function BagLineRow({ detailed }: { detailed: DetailedLine }) {
  const { line, product, variant, lineTotal } = detailed
  const setQty = useBag((state) => state.setQty)

  const percent = discountPercent(product.mrp, product.price)
  const selectId = variantSelectId(line.productId, line.variantId)
  const stockNoteId = `${selectId}-stock`
  const hasStock = product.variants.some((option) => option.inStock)
  const lineName = `${product.lot}, ${variant.label}`

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-4 py-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-5 sm:py-6">
      <LineThumb src={product.images[0]} size="md" className="self-start sm:row-span-3" />

      <div className="sm:col-start-2 sm:row-start-1">
        <p className="label-mono">
          <span className="font-semibold">{product.lot}</span>
          <span className="text-ink-2"> · {product.brand}</span>
        </p>
        <h3 className="mt-1.5 text-[17px] leading-snug font-semibold">{product.name}</h3>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] tabular-nums">
          <span className="font-medium">{formatINR(product.price)}</span>
          {percent > 0 && (
            <>
              <s className="text-ink-3">
                <VisuallyHidden>MRP was </VisuallyHidden>
                {formatINR(product.mrp)}
              </s>
              <span className="label-mono bg-kapton px-1.5 py-0.5 font-semibold">
                <span aria-hidden="true">−{percent}%</span>
                <VisuallyHidden>{percent}% off</VisuallyHidden>
              </span>
            </>
          )}
          <span className="label-mono text-ink-2">each</span>
        </p>
      </div>

      <div className="col-span-2 sm:col-span-1 sm:col-start-2 sm:row-start-2">
        <VariantSelect
          id={selectId}
          label={product.variantLabel}
          variants={product.variants}
          value={variant.id}
          invalid={!variant.inStock}
          describedBy={variant.inStock ? undefined : stockNoteId}
          onChange={(target) => changeVariant(detailed, target)}
        />
        {!variant.inStock && (
          <p id={stockNoteId} className="mt-2 text-[14px] font-medium text-alert">
            {hasStock
              ? 'Out of stock, pick another'
              : 'Out of stock in every option. Remove it or save it for later.'}
          </p>
        )}
      </div>

      <div className="col-span-2 flex flex-wrap items-start justify-between gap-x-4 gap-y-2 sm:col-span-1 sm:col-start-3 sm:row-span-3 sm:row-start-1 sm:flex-col-reverse sm:flex-nowrap sm:items-end">
        <div className="flex flex-col gap-2 sm:flex-col-reverse sm:items-end">
          <Stepper
            label={`Quantity, ${lineName}`}
            value={line.qty}
            max={MAX_QTY}
            onChange={(qty) => setQty(line.productId, line.variantId, qty)}
          />
          {line.qty >= MAX_QTY && (
            <p className="label-mono whitespace-nowrap text-ink-2">Limit {MAX_QTY} per lot</p>
          )}
        </div>
        <p className="display ml-auto text-[clamp(24px,7.5vw,30px)] tabular-nums sm:text-[34px]">
          <VisuallyHidden>Line total </VisuallyHidden>
          {formatINR(lineTotal)}
        </p>
      </div>

      <div className="col-span-2 -my-2 flex gap-6 sm:col-span-1 sm:col-start-2 sm:row-start-3">
        <Button
          variant="link"
          aria-label={`Save for later, ${lineName}`}
          onClick={() => saveForLater(detailed)}
        >
          Save for later
        </Button>
        <Button
          variant="link"
          aria-label={`Remove ${lineName}`}
          onClick={() => removeLine(detailed)}
        >
          Remove
        </Button>
      </div>
    </li>
  )
}
