import { allBanks } from '@/data/banks'
import { savedCard } from '@/data/savedCards'
import { upiApps } from '@/data/upiApps'
import {
  CARD_NETWORK_NAMES,
  paymentMethodLabel,
  validateCardName,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateUpi,
} from '@/domain/payment'
import type { PaymentMethodType, PaymentRequest } from '@/domain/types'

export const UPI_ID_CHOICE = 'upi-id'

export type PaymentDraft = {
  method: PaymentMethodType
  upiChoice: string
  upiId: string
  cardChoice: 'saved' | 'new'
  savedCardCvv: string
  cardNumber: string
  cardExpiry: string
  cardCvv: string
  cardName: string
  bankId: string
}

export type PaymentReading =
  { ready: true; request: PaymentRequest; label: string } | { ready: false; missing: string }

export function createDraft(lastMethod: PaymentMethodType | null): PaymentDraft {
  return {
    method: lastMethod ?? 'upi',
    upiChoice: UPI_ID_CHOICE,
    upiId: '',
    cardChoice: 'saved',
    savedCardCvv: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardName: '',
    bankId: '',
  }
}

export function resolveMethod(method: PaymentMethodType, codAllowed: boolean): PaymentMethodType {
  return method === 'cod' && !codAllowed ? 'upi' : method
}

function ready(request: PaymentRequest, label = paymentMethodLabel(request)): PaymentReading {
  return { ready: true, request, label }
}

function missing(message: string): PaymentReading {
  return { ready: false, missing: message }
}

function readUpi(draft: PaymentDraft): PaymentReading {
  const app = upiApps.find((candidate) => candidate.id === draft.upiChoice)
  if (app) return ready({ method: 'upi', upiId: '' }, `UPI, ${app.name}`)
  if (draft.upiId.trim() === '') return missing('Enter a UPI ID or pick a UPI app')
  if (validateUpi(draft.upiId)) return missing('Enter a valid UPI ID')
  return ready({ method: 'upi', upiId: draft.upiId.trim() })
}

function readCard(draft: PaymentDraft, now: Date): PaymentReading {
  if (draft.cardChoice === 'saved') {
    if (validateCvv(draft.savedCardCvv)) {
      return missing(`Enter the CVV for the card ending ${savedCard.lastFour}`)
    }
    return ready(
      { method: 'card', cardNumber: savedCard.lastFour },
      `${CARD_NETWORK_NAMES[savedCard.network]} card ending ${savedCard.lastFour}`,
    )
  }
  if (validateCardNumber(draft.cardNumber)) return missing('Enter a valid card number')
  if (validateExpiry(draft.cardExpiry, now)) return missing('Enter a valid expiry date')
  if (validateCvv(draft.cardCvv)) return missing('Enter the 3 digit CVV')
  if (validateCardName(draft.cardName)) return missing('Enter the name on the card')
  return ready({ method: 'card', cardNumber: draft.cardNumber })
}

function readBank(draft: PaymentDraft): PaymentReading {
  const bank = allBanks.find((candidate) => candidate.id === draft.bankId)
  if (!bank) return missing('Choose a bank')
  return ready({ method: 'netbanking', bankName: bank.name })
}

export function readPayment(
  method: PaymentMethodType,
  draft: PaymentDraft,
  now: Date,
): PaymentReading {
  switch (method) {
    case 'upi':
      return readUpi(draft)
    case 'card':
      return readCard(draft, now)
    case 'netbanking':
      return readBank(draft)
    case 'cod':
      return ready({ method: 'cod' })
  }
}
