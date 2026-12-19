import { createOrderId } from '@/domain/order'
import { digitsOnly } from '@/domain/payment'
import type { PaymentRequest, PaymentResult } from '@/domain/types'

const LATENCY_MS = 1800
const FAILING_UPI_ID = 'fail@upi'
const FAILING_CARD_ENDING = '0002'

function declineReason(request: PaymentRequest): string | null {
  if (request.method === 'upi' && request.upiId.trim().toLowerCase() === FAILING_UPI_ID) {
    return 'Your UPI app declined the request. Nothing was charged. Try again or pay another way.'
  }
  if (request.method === 'card' && digitsOnly(request.cardNumber).endsWith(FAILING_CARD_ENDING)) {
    return 'The bank declined that card. Nothing was charged. Try another card or pay another way.'
  }
  return null
}

export function pay(request: PaymentRequest): Promise<PaymentResult> {
  return new Promise((resolve) => {
    window.setTimeout(() => {
      const reason = declineReason(request)
      resolve(reason ? { ok: false, reason } : { ok: true, orderId: createOrderId() })
    }, LATENCY_MS)
  })
}
