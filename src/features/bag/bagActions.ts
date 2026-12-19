import { toast } from '@/components/ui/Toast'
import type { DetailedLine, Variant } from '@/domain/types'
import { useBag } from '@/store/bag'
import { useWishlist } from '@/store/wishlist'

export const LINES_ID = 'bag-lines'

export function variantSelectId(productId: string, variantId: string): string {
  return `variant-${productId}-${variantId}`
}

function focusLater(id: string) {
  requestAnimationFrame(() => {
    const target = document.getElementById(id) ?? document.querySelector<HTMLElement>('h1')
    target?.focus({ preventScroll: true })
  })
}

export function removeLine({ line, product }: DetailedLine) {
  const removed = useBag.getState().remove(line.productId, line.variantId)
  if (!removed) return

  toast({
    message: `Removed ${product.lot}.`,
    action: {
      label: 'Undo',
      onAction: () => {
        useBag.getState().restore(removed.line, removed.index)
        focusLater(LINES_ID)
      },
    },
  })
  focusLater(LINES_ID)
}

export function saveForLater({ line, product }: DetailedLine) {
  const removed = useBag.getState().remove(line.productId, line.variantId)
  if (!removed) return

  const wishlist = useWishlist.getState()
  const alreadySaved = wishlist.has(product.id)
  if (!alreadySaved) wishlist.toggle(product.id)

  toast({
    message: `${product.lot} saved for later.`,
    action: {
      label: 'Undo',
      onAction: () => {
        useBag.getState().restore(removed.line, removed.index)
        const savedNow = useWishlist.getState().has(product.id)
        if (!alreadySaved && savedNow) useWishlist.getState().toggle(product.id)
        focusLater(LINES_ID)
      },
    },
  })
  focusLater(LINES_ID)
}

export function changeVariant({ line }: DetailedLine, target: Variant) {
  const { productId, variantId, qty } = line
  const isTarget = (candidate: { productId: string; variantId: string }) =>
    candidate.productId === productId && candidate.variantId === target.id

  const before = useBag.getState().lines
  const existing = before.find(isTarget)
  useBag.getState().changeVariant(productId, variantId, target.id)
  focusLater(variantSelectId(productId, target.id))

  const merged = useBag.getState().lines.find(isTarget)
  if (!existing || !merged) return

  const originals = before
    .map((original, index) => ({ line: original, index }))
    .filter(({ line: original }) => original.productId === productId)
    .filter(({ line: original }) => original.variantId === variantId || isTarget(original))

  const capped = merged.qty < qty + existing.qty
  toast({
    message: capped
      ? `Merged with the ${target.label} line. Quantity capped at ${merged.qty}.`
      : `Merged with the ${target.label} line. Quantity is now ${merged.qty}.`,
    action: {
      label: 'Undo',
      onAction: () => {
        const bag = useBag.getState()
        bag.remove(productId, target.id)
        originals.forEach((original) => bag.restore(original.line, original.index))
        focusLater(variantSelectId(productId, variantId))
      },
    },
  })
}

export function removeCoupon(code: string) {
  useBag.getState().removeCoupon()
  toast({
    message: `${code} removed.`,
    action: { label: 'Undo', onAction: () => useBag.getState().applyCoupon(code) },
  })
}
