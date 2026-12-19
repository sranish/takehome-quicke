import { COD_LIMIT } from './pricing'
import type { CardNetwork, PaymentMethodType, PaymentRequest } from './types'

const UPI_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/
const CARD_MIN_DIGITS = 13
const CARD_MAX_DIGITS = 19

export const CARD_NETWORK_NAMES: Record<CardNetwork, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  rupay: 'RuPay',
}

const METHOD_TYPES: PaymentMethodType[] = ['upi', 'card', 'netbanking', 'cod']

export function isPaymentMethodType(value: unknown): value is PaymentMethodType {
  return METHOD_TYPES.some((type) => type === value)
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

export function validateUpi(value: string): string | null {
  const id = value.trim()
  if (id === '') return 'Enter a UPI ID.'
  if (!id.includes('@') || id.endsWith('@')) {
    return 'That UPI ID is missing its handle. It should look like name@bank.'
  }
  if (!UPI_PATTERN.test(id)) {
    return 'That UPI ID does not look right. It should look like name@bank.'
  }
  return null
}

export function formatCardNumber(value: string): string {
  const digits = digitsOnly(value).slice(0, CARD_MAX_DIGITS)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function luhn(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false
  let sum = 0
  let double = false
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index])
    if (double) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    double = !double
  }
  return sum % 10 === 0
}

export function detectNetwork(cardNumber: string): CardNetwork | null {
  const digits = digitsOnly(cardNumber)
  const firstTwo = Number(digits.slice(0, 2))
  const firstFour = Number(digits.slice(0, 4))

  if (digits.startsWith('4')) return 'visa'
  if (digits.length >= 2 && firstTwo >= 51 && firstTwo <= 55) return 'mastercard'
  if (digits.length >= 4 && firstFour >= 2221 && firstFour <= 2720) return 'mastercard'
  if (['60', '65', '81', '82', '508'].some((prefix) => digits.startsWith(prefix))) return 'rupay'
  return null
}

export function validateCardNumber(value: string): string | null {
  const digits = digitsOnly(value)
  if (digits === '') return 'Enter the card number.'
  if (digits.length < CARD_MIN_DIGITS) {
    return 'That card number is too short. Cards have 13 to 19 digits.'
  }
  if (digits.length > CARD_MAX_DIGITS) {
    return 'That card number is too long. Cards have 13 to 19 digits.'
  }
  if (/^(\d)\1+$/.test(digits) || !luhn(digits)) {
    return 'That card number does not check out. Look for a mistyped digit.'
  }
  return null
}

export function formatExpiry(value: string): string {
  const [monthPart, yearPart = ''] = value.split('/')
  const month = digitsOnly(monthPart)
  const year = digitsOnly(yearPart)
  const paddedMonth = value.includes('/') && /^[1-9]$/.test(month) ? `0${month}` : month
  if (paddedMonth.length === 2 && /^20\d$/.test(year)) return `${paddedMonth}/${year}`

  const typed = paddedMonth + (/^20\d\d/.test(year) ? year.slice(2, 4) : year)
  const digits = (Number(typed[0]) > 1 ? `0${typed}` : typed).slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function validateExpiry(value: string, now: Date): string | null {
  const expiry = value.trim()
  if (expiry === '') return 'Enter the expiry date.'
  if (!/^\d{2}\/\d{2}$/.test(expiry)) return 'Expiry should look like MM/YY.'

  const month = Number(expiry.slice(0, 2))
  const year = 2000 + Number(expiry.slice(3))
  if (month < 1 || month > 12) return 'That month does not exist. Use 01 to 12.'

  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'That card has expired. Use another card.'
  }
  return null
}

export function validateCvv(value: string): string | null {
  if (value.trim() === '') return 'Enter the CVV.'
  if (!/^\d{3}$/.test(value.trim())) return 'The CVV is the 3 digits on the back of the card.'
  return null
}

export function validateCardName(value: string): string | null {
  if (value.trim() === '') return 'Enter the name printed on the card.'
  return null
}

export function isCodAllowed(payable: number): boolean {
  return payable < COD_LIMIT
}

export function paymentMethodLabel(request: PaymentRequest): string {
  switch (request.method) {
    case 'upi':
      return `UPI, ${request.upiId.trim()}`
    case 'card': {
      const network = detectNetwork(request.cardNumber)
      const lastFour = digitsOnly(request.cardNumber).slice(-4)
      return network
        ? `${CARD_NETWORK_NAMES[network]} card ending ${lastFour}`
        : `Card ending ${lastFour}`
    }
    case 'netbanking':
      return `Net banking, ${request.bankName}`
    case 'cod':
      return 'Cash on delivery'
  }
}
