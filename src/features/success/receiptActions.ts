import { buildReceiptText, orderSummary, receiptFileName } from '@/domain/receipt'
import type { Order } from '@/domain/types'

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function downloadReceipt(order: Order): void {
  const blob = new Blob([buildReceiptText(order)], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = receiptFileName(order)
  link.click()
  URL.revokeObjectURL(url)
}

type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed'

export async function shareOrder(order: Order): Promise<ShareOutcome> {
  const text = orderSummary(order)

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: `Kessler order ${order.id}`, text })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    }
  }

  return (await copyText(text)) ? 'copied' : 'failed'
}
