import { formatPhone } from './address'
import { formatDateTime, formatDay, formatTime } from './delivery'
import { formatINR } from './money'
import { paymentMethodLabel } from './payment'
import type { Address, Order, OrderLine } from './types'

const WIDTH = 46
const HEAVY_RULE = '='.repeat(WIDTH)
const LIGHT_RULE = '-'.repeat(WIDTH)
const LOT_INDENT = ' '.repeat(9)

export function orderLineTotal(line: OrderLine): number {
  return line.price * line.qty
}

export function orderItemCount(order: Order): number {
  return order.lines.reduce((sum, line) => sum + line.qty, 0)
}

export function isCashOnDelivery(order: Order): boolean {
  return order.methodLabel === paymentMethodLabel({ method: 'cod' })
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function landingWindow(order: Order, now: Date): { headline: string; detail: string } {
  const eta = new Date(order.etaDate)
  if (order.slot.kind === 'window') {
    return { headline: `Lands ${formatDay(eta)}`, detail: order.slot.detail }
  }
  const day = isSameDay(eta, now) ? 'today' : formatDay(eta)
  return { headline: `Lands by ${formatTime(eta)} ${day}`, detail: order.slot.label }
}

function landingRow(order: Order): string {
  const eta = new Date(order.etaDate)
  if (order.slot.kind === 'window') {
    return row('Lands', `${formatDay(eta)}, ${order.slot.detail}`)
  }
  return row('Lands by', formatDateTime(eta))
}

export function addressLines(address: Address): string[] {
  return [
    `${address.name} (${address.tag})`,
    address.line1,
    address.line2,
    `${address.city}, ${address.state} ${address.pincode}`,
    `Phone ${formatPhone(address.phone)}`,
  ].filter((line) => line.trim() !== '')
}

export function receiptFileName(order: Order): string {
  return `kessler-${order.id}.txt`
}

export function orderSummary(order: Order): string {
  const count = orderItemCount(order)
  const items = count === 1 ? '1 item' : `${count} items`
  const eta = new Date(order.etaDate)
  const landing =
    order.slot.kind === 'window'
      ? `Lands ${formatDay(eta)}, ${order.slot.detail}`
      : `Lands by ${formatTime(eta)}, ${formatDay(eta)}`
  return `Kessler order ${order.id}. ${items}, ${formatINR(order.totals.payable)}. ${landing}.`
}

function row(label: string, value: string, width = WIDTH): string {
  const dots = Math.max(3, width - label.length - value.length - 2)
  return `${label} ${'.'.repeat(dots)} ${value}`
}

export function buildReceiptText(order: Order): string {
  const { totals, address } = order
  const cash = isCashOnDelivery(order)

  const lots = order.lines.flatMap((line) => [
    `${line.lot}  ${line.name}`,
    LOT_INDENT +
      row(
        `${line.variantLabel} x ${line.qty}`,
        formatINR(orderLineTotal(line)),
        WIDTH - LOT_INDENT.length,
      ),
  ])

  const breakdown = [row('Total MRP', formatINR(totals.mrpTotal))]
  if (totals.productDiscount > 0) {
    breakdown.push(row('Discount on MRP', `−${formatINR(totals.productDiscount)}`))
  }
  if (order.couponCode) {
    breakdown.push(row(`Coupon ${order.couponCode}`, `−${formatINR(totals.couponDiscount)}`))
  }
  breakdown.push(row('Delivery', totals.deliveryFee > 0 ? formatINR(totals.deliveryFee) : 'Free'))

  const text = [
    'KESSLER ORBITAL SALVAGE CO.',
    'SHIPPING MANIFEST',
    HEAVY_RULE,
    row('Order no', order.id),
    row('Placed', formatDateTime(new Date(order.placedAt))),
    row(cash ? 'Pay with' : 'Paid with', order.methodLabel),
    row('Status', cash ? 'ORDER PLACED' : 'PAID'),
    LIGHT_RULE,
    ...lots,
    LIGHT_RULE,
    ...breakdown,
    HEAVY_RULE,
    row(cash ? 'DUE ON DELIVERY' : 'ORDER TOTAL', formatINR(totals.payable)),
  ]
  if (totals.totalSavings > 0) {
    text.push(`You saved ${formatINR(totals.totalSavings)} on this order`)
  }
  text.push(LIGHT_RULE, 'DELIVER TO', ...addressLines(address), landingRow(order), '')
  return text.join('\n')
}
