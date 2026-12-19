import { estimateDelivery } from './delivery'
import type { Address, DeliverySlot, DetailedLine, Order, Totals } from './types'

const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const ID_LENGTH = 6

export function createOrderId(): string {
  let suffix = ''
  for (let index = 0; index < ID_LENGTH; index += 1) {
    suffix += ID_ALPHABET[Math.floor(Math.random() * ID_ALPHABET.length)]
  }
  return `KSL-${suffix}`
}

type OrderInput = {
  id: string
  lines: DetailedLine[]
  totals: Totals
  couponCode: string | null
  methodLabel: string
  address: Address
  slot: DeliverySlot
  now: Date
}

export function buildOrder(input: OrderInput): Order {
  return {
    id: input.id,
    placedAt: input.now.toISOString(),
    lines: input.lines.map(({ line, product, variant }) => ({
      productId: product.id,
      lot: product.lot,
      name: product.name,
      variantLabel: variant.label,
      qty: line.qty,
      price: product.price,
    })),
    totals: { ...input.totals },
    couponCode: input.totals.couponDiscount > 0 ? input.couponCode : null,
    methodLabel: input.methodLabel,
    address: { ...input.address },
    slot: { ...input.slot },
    etaDate: estimateDelivery(input.slot, input.now).toISOString(),
  }
}
