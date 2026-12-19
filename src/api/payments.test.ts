import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PaymentRequest } from '@/domain/types'
import { pay } from './payments'

async function settle(request: PaymentRequest) {
  const result = pay(request)
  await vi.advanceTimersByTimeAsync(1800)
  return result
}

describe('pay', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('takes about 1.8 seconds', async () => {
    let settled = false
    void pay({ method: 'cod' }).then(() => {
      settled = true
    })
    await vi.advanceTimersByTimeAsync(1700)
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(100)
    expect(settled).toBe(true)
  })

  it('returns a new order id on success', async () => {
    const requests: PaymentRequest[] = [
      { method: 'upi', upiId: 'ira@ybl' },
      { method: 'card', cardNumber: '4242 4242 4242 4242' },
      { method: 'netbanking', bankName: 'HDFC Bank' },
      { method: 'cod' },
    ]
    for (const request of requests) {
      expect(await settle(request)).toEqual({
        ok: true,
        orderId: expect.stringMatching(/^KSL-[A-Z0-9]{6}$/),
      })
    }
  })

  it('declines fail@upi in any case', async () => {
    expect(await settle({ method: 'upi', upiId: ' Fail@UPI ' })).toEqual({
      ok: false,
      reason:
        'Your UPI app declined the request. Nothing was charged. Try again or pay another way.',
    })
  })

  it('declines a card ending 0002', async () => {
    expect(await settle({ method: 'card', cardNumber: '4000 0000 0000 0002' })).toEqual({
      ok: false,
      reason:
        'The bank declined that card. Nothing was charged. Try another card or pay another way.',
    })
  })
})
