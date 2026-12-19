import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { normaliseCode } from '@/domain/coupons'
import { clampQty } from '@/domain/pricing'
import type { BagLine, Product } from '@/domain/types'

type RemovedLine = { line: BagLine; index: number }

type BagState = {
  lines: BagLine[]
  couponCode: string | null
  add: (productId: string, variantId: string, qty?: number) => void
  setQty: (productId: string, variantId: string, qty: number) => void
  changeVariant: (productId: string, fromVariantId: string, toVariantId: string) => void
  remove: (productId: string, variantId: string) => RemovedLine | null
  restore: (line: BagLine, index: number) => void
  dropMissing: (products: Product[]) => void
  applyCoupon: (code: string) => void
  removeCoupon: () => void
  clear: () => void
}

function isSameLine(line: BagLine, productId: string, variantId: string): boolean {
  return line.productId === productId && line.variantId === variantId
}

function addToLines(lines: BagLine[], incoming: BagLine): BagLine[] {
  const exists = lines.some((line) => isSameLine(line, incoming.productId, incoming.variantId))
  if (!exists) {
    return [...lines, { ...incoming, qty: clampQty(incoming.qty) }]
  }
  return lines.map((line) =>
    isSameLine(line, incoming.productId, incoming.variantId)
      ? { ...line, qty: clampQty(line.qty + incoming.qty) }
      : line,
  )
}

function isBagLine(value: unknown): value is BagLine {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.productId === 'string' &&
    typeof candidate.variantId === 'string' &&
    typeof candidate.qty === 'number' &&
    Number.isFinite(candidate.qty)
  )
}

function sanitiseLines(value: unknown): BagLine[] {
  if (!Array.isArray(value)) return []
  return value.filter(isBagLine).reduce<BagLine[]>((lines, line) => {
    const clean = { productId: line.productId, variantId: line.variantId, qty: clampQty(line.qty) }
    return addToLines(lines, clean)
  }, [])
}

export const useBag = create<BagState>()(
  persist(
    (set, get) => ({
      lines: [],
      couponCode: null,

      add: (productId, variantId, qty = 1) => {
        set({ lines: addToLines(get().lines, { productId, variantId, qty }) })
      },

      setQty: (productId, variantId, qty) => {
        set({
          lines: get().lines.map((line) =>
            isSameLine(line, productId, variantId) ? { ...line, qty: clampQty(qty) } : line,
          ),
        })
      },

      changeVariant: (productId, fromVariantId, toVariantId) => {
        if (fromVariantId === toVariantId) return
        const lines = get().lines
        const source = lines.find((line) => isSameLine(line, productId, fromVariantId))
        if (!source) return
        const target = lines.find((line) => isSameLine(line, productId, toVariantId))
        const moved = {
          productId,
          variantId: toVariantId,
          qty: clampQty(source.qty + (target?.qty ?? 0)),
        }
        set({
          lines: lines
            .filter((line) => line !== target)
            .map((line) => (line === source ? moved : line)),
        })
      },

      remove: (productId, variantId) => {
        const lines = get().lines
        const index = lines.findIndex((line) => isSameLine(line, productId, variantId))
        if (index === -1) return null
        set({ lines: lines.filter((_, position) => position !== index) })
        return { line: lines[index], index }
      },

      restore: (line, index) => {
        const lines = get().lines
        const exists = lines.some((current) => isSameLine(current, line.productId, line.variantId))
        if (exists) {
          set({ lines: addToLines(lines, line) })
          return
        }
        const restored = { ...line, qty: clampQty(line.qty) }
        set({ lines: [...lines.slice(0, index), restored, ...lines.slice(index)] })
      },

      dropMissing: (products) => {
        const lines = get().lines
        const known = lines.filter((line) =>
          products.some(
            (product) =>
              product.id === line.productId &&
              product.variants.some((variant) => variant.id === line.variantId),
          ),
        )
        if (known.length !== lines.length) set({ lines: known })
      },

      applyCoupon: (code) => set({ couponCode: normaliseCode(code) }),
      removeCoupon: () => set({ couponCode: null }),
      clear: () => set({ lines: [], couponCode: null }),
    }),
    {
      name: 'kessler.bag.v1',
      partialize: (state) => ({ lines: state.lines, couponCode: state.couponCode }),
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as { lines?: unknown; couponCode?: unknown }
        return {
          ...current,
          lines: sanitiseLines(saved.lines),
          couponCode: typeof saved.couponCode === 'string' ? saved.couponCode : null,
        }
      },
    },
  ),
)

export function selectCount(state: { lines: BagLine[] }): number {
  return state.lines.reduce((sum, line) => sum + line.qty, 0)
}
