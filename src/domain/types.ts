export type Category = 'hardware' | 'wearables' | 'provisions' | 'paper' | 'fragments'

export type Variant = { id: string; label: string; inStock: boolean }

export type Product = {
  id: string
  lot: string
  brand: string
  name: string
  category: Category
  price: number
  mrp: number
  images: string[]
  variantLabel: string
  variants: Variant[]
  specs: { label: string; value: string }[]
  blurb: string
}

export type BagLine = { productId: string; variantId: string; qty: number }

export type DetailedLine = {
  line: BagLine
  product: Product
  variant: Variant
  lineTotal: number
  lineMrp: number
}

export type Coupon = {
  code: string
  title: string
  description: string
  terms: string[]
  kind: 'flat' | 'percent'
  value: number
  maxDiscount?: number
  minOrder: number
  expiresAt: string
  categories?: Category[]
}

export type CouponEvaluation =
  | { status: 'available'; discount: number }
  | { status: 'unavailable'; reason: string; shortfall?: number }

export type RankedCoupon = { coupon: Coupon; evaluation: CouponEvaluation }

export type CodeValidation = { ok: true; coupon: Coupon } | { ok: false; message: string }

export type Totals = {
  mrpTotal: number
  subtotal: number
  productDiscount: number
  couponDiscount: number
  deliveryFee: number
  freeDeliveryGap: number
  payable: number
  totalSavings: number
}

export type Address = {
  id: string
  name: string
  phone: string
  line1: string
  line2: string
  city: string
  state: string
  pincode: string
  tag: 'Home' | 'Work'
}

export type NewAddress = Omit<Address, 'id'>

export type DeliverySlot =
  | { id: string; kind: 'express'; label: string; detail: string }
  | {
      id: string
      kind: 'window'
      label: string
      detail: string
      dayOffset: number
      endHour: number
    }

export type PaymentMethodType = 'upi' | 'card' | 'netbanking' | 'cod'

export type CardNetwork = 'visa' | 'mastercard' | 'rupay'

export type PaymentRequest =
  | { method: 'upi'; upiId: string }
  | { method: 'card'; cardNumber: string }
  | { method: 'netbanking'; bankName: string }
  | { method: 'cod' }

export type PaymentResult = { ok: true; orderId: string } | { ok: false; reason: string }

export type Bank = { id: string; name: string }

export type UpiApp = { id: string; name: string; handles: string[] }

export type OrderLine = {
  productId: string
  lot: string
  name: string
  variantLabel: string
  qty: number
  price: number
}

export type Order = {
  id: string
  placedAt: string
  lines: OrderLine[]
  totals: Totals
  couponCode: string | null
  methodLabel: string
  address: Address
  slot: DeliverySlot
  etaDate: string
}
