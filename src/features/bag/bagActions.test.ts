import { beforeEach, describe, expect, it, vi } from 'vitest'
import { toast } from '@/components/ui/Toast'
import { resolveLines } from '@/domain/pricing'
import { makeProduct } from '@/test/fixtures'
import { useBag } from '@/store/bag'
import { changeVariant } from './bagActions'

vi.mock('@/components/ui/Toast', () => ({ toast: vi.fn() }))

const products = [makeProduct('a', 500), makeProduct('b', 300)]
const large = products[0].variants[1]

function seed(lines: { productId: string; variantId: string; qty: number }[]) {
  useBag.setState({ lines })
  return resolveLines(lines, products)
}

function lastToast() {
  return vi.mocked(toast).mock.calls.at(-1)?.[0]
}

describe('changeVariant', () => {
  beforeEach(() => {
    vi.mocked(toast).mockClear()
    useBag.getState().clear()
  })

  it('changes the option without a toast when no line is in the way', () => {
    const [small] = seed([{ productId: 'a', variantId: 's', qty: 2 }])
    changeVariant(small, large)
    expect(useBag.getState().lines).toEqual([{ productId: 'a', variantId: 'l', qty: 2 }])
    expect(toast).not.toHaveBeenCalled()
  })

  it('merges into an existing line and offers an undo that restores both lines in place', () => {
    const original = [
      { productId: 'a', variantId: 's', qty: 2 },
      { productId: 'b', variantId: 's', qty: 1 },
      { productId: 'a', variantId: 'l', qty: 3 },
    ]
    const [small] = seed(original)
    changeVariant(small, large)
    expect(useBag.getState().lines).toEqual([
      { productId: 'a', variantId: 'l', qty: 5 },
      { productId: 'b', variantId: 's', qty: 1 },
    ])
    expect(lastToast()?.message).toBe('Merged with the Large line. Quantity is now 5.')

    lastToast()?.action?.onAction()
    expect(useBag.getState().lines).toEqual(original)
  })

  it('undoes a capped merge back to the original quantities', () => {
    const original = [
      { productId: 'a', variantId: 'l', qty: 7 },
      { productId: 'a', variantId: 's', qty: 6 },
    ]
    const detailed = seed(original)
    changeVariant(detailed[1], large)
    expect(useBag.getState().lines).toEqual([{ productId: 'a', variantId: 'l', qty: 10 }])
    expect(lastToast()?.message).toBe('Merged with the Large line. Quantity capped at 10.')

    lastToast()?.action?.onAction()
    expect(useBag.getState().lines).toEqual(original)
  })
})
