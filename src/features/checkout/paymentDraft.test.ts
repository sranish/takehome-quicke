import { describe, expect, it } from 'vitest'
import { createDraft, readPayment, resolveMethod, type PaymentDraft } from './paymentDraft'

const NOW = new Date(2026, 11, 19)

function draftWith(patch: Partial<PaymentDraft>): PaymentDraft {
  return { ...createDraft(null), ...patch }
}

describe('createDraft', () => {
  it('starts on UPI when nothing was used before', () => {
    expect(createDraft(null).method).toBe('upi')
  })

  it('starts on the last used method', () => {
    expect(createDraft('netbanking').method).toBe('netbanking')
  })
})

describe('resolveMethod', () => {
  it('falls back to UPI when cash on delivery is not allowed', () => {
    expect(resolveMethod('cod', false)).toBe('upi')
  })

  it('keeps cash on delivery when it is allowed', () => {
    expect(resolveMethod('cod', true)).toBe('cod')
  })

  it('leaves the other methods alone', () => {
    expect(resolveMethod('card', false)).toBe('card')
  })
})

describe('readPayment', () => {
  it('says what is missing for an empty UPI ID', () => {
    expect(readPayment('upi', draftWith({}), NOW)).toEqual({
      ready: false,
      missing: 'Enter a UPI ID or pick a UPI app',
    })
  })

  it('asks for a valid UPI ID when the format is wrong', () => {
    expect(readPayment('upi', draftWith({ upiId: 'ira' }), NOW)).toEqual({
      ready: false,
      missing: 'Enter a valid UPI ID',
    })
  })

  it('is ready with a valid UPI ID', () => {
    expect(readPayment('upi', draftWith({ upiId: ' ira@ybl ' }), NOW)).toEqual({
      ready: true,
      request: { method: 'upi', upiId: 'ira@ybl' },
      label: 'UPI, ira@ybl',
    })
  })

  it('is ready as soon as a UPI app is picked', () => {
    expect(readPayment('upi', draftWith({ upiChoice: 'gpay' }), NOW)).toEqual({
      ready: true,
      request: { method: 'upi', upiId: '' },
      label: 'UPI, Google Pay',
    })
  })

  it('needs only the CVV for the saved card', () => {
    expect(readPayment('card', draftWith({}), NOW)).toEqual({
      ready: false,
      missing: 'Enter the CVV for the card ending 4242',
    })
    expect(readPayment('card', draftWith({ savedCardCvv: '123' }), NOW)).toEqual({
      ready: true,
      request: { method: 'card', cardNumber: '4242' },
      label: 'Visa card ending 4242',
    })
  })

  it('walks a new card field by field', () => {
    const card = draftWith({ cardChoice: 'new' })
    const missing = (patch: Partial<PaymentDraft>) =>
      readPayment('card', { ...card, ...patch }, NOW)

    expect(missing({})).toEqual({ ready: false, missing: 'Enter a valid card number' })
    expect(missing({ cardNumber: '5555 5555 5555 4444' })).toEqual({
      ready: false,
      missing: 'Enter a valid expiry date',
    })
    expect(missing({ cardNumber: '5555 5555 5555 4444', cardExpiry: '11/26' })).toEqual({
      ready: false,
      missing: 'Enter a valid expiry date',
    })
    expect(missing({ cardNumber: '5555 5555 5555 4444', cardExpiry: '12/26' })).toEqual({
      ready: false,
      missing: 'Enter the 3 digit CVV',
    })
    expect(
      missing({ cardNumber: '5555 5555 5555 4444', cardExpiry: '12/26', cardCvv: '123' }),
    ).toEqual({ ready: false, missing: 'Enter the name on the card' })
  })

  it('is ready with a complete new card', () => {
    const draft = draftWith({
      cardChoice: 'new',
      cardNumber: '5555 5555 5555 4444',
      cardExpiry: '12/26',
      cardCvv: '123',
      cardName: 'Ira V',
    })
    expect(readPayment('card', draft, NOW)).toEqual({
      ready: true,
      request: { method: 'card', cardNumber: '5555 5555 5555 4444' },
      label: 'Mastercard card ending 4444',
    })
  })

  it('needs a bank for net banking', () => {
    expect(readPayment('netbanking', draftWith({}), NOW)).toEqual({
      ready: false,
      missing: 'Choose a bank',
    })
    expect(readPayment('netbanking', draftWith({ bankId: 'hdfc' }), NOW)).toEqual({
      ready: true,
      request: { method: 'netbanking', bankName: 'HDFC Bank' },
      label: 'Net banking, HDFC Bank',
    })
  })

  it('needs nothing for cash on delivery', () => {
    expect(readPayment('cod', draftWith({}), NOW)).toEqual({
      ready: true,
      request: { method: 'cod' },
      label: 'Cash on delivery',
    })
  })
})
