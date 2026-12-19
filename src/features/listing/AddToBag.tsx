import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { Popover } from '@/components/ui/Popover'
import { Sheet } from '@/components/ui/Sheet'
import { toast } from '@/components/ui/Toast'
import { VisuallyHidden } from '@/components/ui/VisuallyHidden'
import { MAX_QTY } from '@/domain/pricing'
import type { Product } from '@/domain/types'
import { useBag } from '@/store/bag'
import { isInStock } from './listingQuery'
import { useWideLayout } from './useWideLayout'
import { VariantPicker } from './VariantPicker'

type AddToBagProps = {
  product: Product
  look?: 'strip' | 'primary'
}

function onlyInStockVariantId(product: Product): string | null {
  const inStock = product.variants.filter((variant) => variant.inStock)
  return inStock.length === 1 ? inStock[0].id : null
}

export function AddToBag({ product, look = 'strip' }: AddToBagProps) {
  const wide = useWideLayout()
  const navigate = useNavigate()
  const lines = useBag((state) => state.lines)
  const add = useBag((state) => state.add)
  const [open, setOpen] = useState(false)
  const [variantId, setVariantId] = useState<string | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const kind = product.variantLabel.toLowerCase()
  const variant = product.variants.find((candidate) => candidate.id === variantId)
  const lineInBag = lines.find(
    (line) => line.productId === product.id && line.variantId === variantId,
  )
  const qtyInBag = lineInBag?.qty ?? 0

  function togglePicker() {
    if (!open) setVariantId(onlyInStockVariantId(product))
    setOpen(!open)
  }

  function close() {
    setOpen(false)
  }

  function confirm() {
    if (!variant) return
    const what = `${product.lot}, ${kind} ${variant.label}`
    const viewBag = { label: 'View bag', onAction: () => navigate('/bag') }
    if (qtyInBag >= MAX_QTY) {
      toast({ message: `${what} is at the limit of ${MAX_QTY}. Nothing added.`, action: viewBag })
    } else {
      add(product.id, variant.id)
      toast({ message: `Added. ${what}.`, action: viewBag })
    }
    close()
  }

  if (!isInStock(product)) {
    return look === 'primary' ? (
      <Button disabled className="w-full">
        Sold out
      </Button>
    ) : (
      <p className="label-mono flex h-11 items-center border-t border-line px-2.5 font-medium text-alert md:px-4">
        Sold out
      </p>
    )
  }

  const picker = (
    <VariantPicker
      product={product}
      variantId={variantId}
      qtyInBag={qtyInBag}
      onSelect={setVariantId}
      onConfirm={confirm}
    />
  )

  return (
    <>
      {look === 'primary' ? (
        <Button
          ref={triggerRef}
          size="lg"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={togglePicker}
          className="w-full"
        >
          Add to bag<VisuallyHidden>, {product.lot}</VisuallyHidden>
        </Button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={togglePicker}
          className="label-mono flex h-11 w-full items-center justify-between border-t border-line px-2.5 font-medium transition-colors duration-120 hover:bg-kapton active:bg-kapton-pressed aria-expanded:bg-kapton md:px-4"
        >
          <span>
            Add to bag<VisuallyHidden>, {product.lot}</VisuallyHidden>
          </span>
          <Icon name="plus" size={14} />
        </button>
      )}

      {wide ? (
        <Popover
          open={open}
          onClose={close}
          anchorRef={triggerRef}
          label={`Choose ${kind}, ${product.lot}`}
          className="w-[320px] p-4"
        >
          {picker}
        </Popover>
      ) : (
        <Sheet open={open} onClose={close} title={`Choose ${kind}`}>
          {picker}
        </Sheet>
      )}
    </>
  )
}
