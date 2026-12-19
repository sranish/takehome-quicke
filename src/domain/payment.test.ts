import { describe, expect, it } from 'vitest'
import { NOW } from '@/test/fixtures'
import {
  detectNetwork,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  isCodAllowed,
  isPaymentMethodType,
  luhn,
  paymentMethodLabel,
  validateCardName,
  validateCardNumber,
  validateCvv,
  validateExpiry,
  validateUpi,
} from './payment'

describe('validateUpi', () => {
  it('accepts well formed ids', () => {
    expect(validateUpi('ira@okhdfcbank')).toBeNull()
    expect(validateUpi('ira.v-98_1@ybl')).toBeNull()
    expect(validateUpi('9845012736@paytm')).toBeNull()
    expect(validateUpi('  ira@upi  ')).toBeNull()
    expect(validateUpi('fail@upi')).toBeNull()
  })

  it('asks for an id when blank', () => {
    expect(validateUpi('  ')).toBe('Enter a UPI ID.')
  })

  it('points out a missing handle', () => {
    const message = 'That UPI ID is missing its handle. It should look like name@bank.'
    expect(validateUpi('ira')).toBe(message)
    expect(validateUpi('ira@')).toBe(message)
  })

  it('rejects other malformed ids', () => {
    const message = 'That UPI ID does not look right. It should look like name@bank.'
    expect(validateUpi('i@ybl')).toBe(message)
    expect(validateUpi('ira@y')).toBe(message)
    expect(validateUpi('ira@ok1')).toBe(message)
    expect(validateUpi('ira v@ybl')).toBe(message)
    expect(validateUpi('ira@ybl@ybl')).toBe(message)
    expect(validateUpi('@ybl')).toBe(message)
  })
})

describe('card number helpers', () => {
  it('strips everything but digits', () => {
    expect(digitsOnly('4242-4242 abcd 42')).toBe('4242424242')
  })

  it('groups digits in fours', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242')
    expect(formatCardNumber('42424')).toBe('4242 4')
    expect(formatCardNumber('4242')).toBe('4242')
    expect(formatCardNumber('4242 4242-42')).toBe('4242 4242 42')
  })

  it('stops at 19 digits', () => {
    expect(formatCardNumber('1234567890123456789999')).toBe('1234 5678 9012 3456 789')
  })
})

describe('luhn', () => {
  it('passes valid numbers', () => {
    expect(luhn('4242424242424242')).toBe(true)
    expect(luhn('5555555555554444')).toBe(true)
    expect(luhn('2223003122003222')).toBe(true)
    expect(luhn('6521111111111110')).toBe(true)
    expect(luhn('4000000000000002')).toBe(true)
  })

  it('fails a number with one wrong digit', () => {
    expect(luhn('4242424242424241')).toBe(false)
    expect(luhn('5555555555554445')).toBe(false)
  })

  it('fails anything that is not all digits', () => {
    expect(luhn('')).toBe(false)
    expect(luhn('4242 4242')).toBe(false)
  })
})

describe('detectNetwork', () => {
  it('reads Visa from a leading 4', () => {
    expect(detectNetwork('4')).toBe('visa')
    expect(detectNetwork('4242 4242 4242 4242')).toBe('visa')
  })

  it('reads Mastercard from 51 to 55', () => {
    expect(detectNetwork('50')).toBeNull()
    expect(detectNetwork('51')).toBe('mastercard')
    expect(detectNetwork('5555555555554444')).toBe('mastercard')
    expect(detectNetwork('56')).toBeNull()
  })

  it('reads Mastercard from 2221 to 2720', () => {
    expect(detectNetwork('2220')).toBeNull()
    expect(detectNetwork('2221')).toBe('mastercard')
    expect(detectNetwork('2223003122003222')).toBe('mastercard')
    expect(detectNetwork('2720')).toBe('mastercard')
    expect(detectNetwork('2721')).toBeNull()
    expect(detectNetwork('27')).toBeNull()
  })

  it('reads RuPay from 60, 65, 81, 82 and 508', () => {
    expect(detectNetwork('6074')).toBe('rupay')
    expect(detectNetwork('6521')).toBe('rupay')
    expect(detectNetwork('8172')).toBe('rupay')
    expect(detectNetwork('8201')).toBe('rupay')
    expect(detectNetwork('5085')).toBe('rupay')
    expect(detectNetwork('507')).toBeNull()
  })

  it('knows nothing about other ranges or an empty field', () => {
    expect(detectNetwork('')).toBeNull()
    expect(detectNetwork('3782')).toBeNull()
  })
})

describe('validateCardNumber', () => {
  it('accepts a valid number with or without spaces', () => {
    expect(validateCardNumber('4242 4242 4242 4242')).toBeNull()
    expect(validateCardNumber('5555555555554444')).toBeNull()
  })

  it('asks for a number when blank', () => {
    expect(validateCardNumber('')).toBe('Enter the card number.')
  })

  it('rejects fewer than 13 digits', () => {
    expect(validateCardNumber('4242 4242 4242')).toBe(
      'That card number is too short. Cards have 13 to 19 digits.',
    )
  })

  it('rejects more than 19 digits', () => {
    expect(validateCardNumber('42424242424242424242')).toBe(
      'That card number is too long. Cards have 13 to 19 digits.',
    )
  })

  it('rejects one digit repeated, which passes Luhn when it is all zeros', () => {
    expect(validateCardNumber('0000 0000 0000 0000')).toBe(
      'That card number does not check out. Look for a mistyped digit.',
    )
  })

  it('rejects a number that fails the Luhn check', () => {
    expect(validateCardNumber('4242 4242 4242 4241')).toBe(
      'That card number does not check out. Look for a mistyped digit.',
    )
  })
})

describe('expiry', () => {
  it('formats digits as MM/YY while typing', () => {
    expect(formatExpiry('1')).toBe('1')
    expect(formatExpiry('12')).toBe('12')
    expect(formatExpiry('122')).toBe('12/2')
    expect(formatExpiry('1228')).toBe('12/28')
    expect(formatExpiry('12/289')).toBe('12/28')
  })

  it('pads a one digit month when a slash follows it', () => {
    expect(formatExpiry('1/27')).toBe('01/27')
    expect(formatExpiry('1/')).toBe('01')
  })

  it('shortens a four digit year, pasted or typed one character at a time', () => {
    const typeInto = (text: string) =>
      [...text].reduce((value, character) => formatExpiry(value + character), '')

    expect(formatExpiry('12/2027')).toBe('12/27')
    expect(formatExpiry('12/202')).toBe('12/202')
    expect(typeInto('12/2027')).toBe('12/27')
    expect(typeInto('1/27')).toBe('01/27')
    expect(typeInto('1227')).toBe('12/27')
  })

  it('pads a month that can only be a single digit', () => {
    expect(formatExpiry('7')).toBe('07')
    expect(formatExpiry('728')).toBe('07/28')
  })

  it('accepts this month and later', () => {
    expect(validateExpiry('12/26', NOW)).toBeNull()
    expect(validateExpiry('01/27', NOW)).toBeNull()
    expect(validateExpiry('06/31', NOW)).toBeNull()
  })

  it('rejects a month or year in the past', () => {
    const message = 'That card has expired. Use another card.'
    expect(validateExpiry('11/26', NOW)).toBe(message)
    expect(validateExpiry('12/25', NOW)).toBe(message)
  })

  it('rejects blank, malformed and impossible dates', () => {
    expect(validateExpiry('', NOW)).toBe('Enter the expiry date.')
    expect(validateExpiry('12/2', NOW)).toBe('Expiry should look like MM/YY.')
    expect(validateExpiry('1228', NOW)).toBe('Expiry should look like MM/YY.')
    expect(validateExpiry('13/28', NOW)).toBe('That month does not exist. Use 01 to 12.')
    expect(validateExpiry('00/28', NOW)).toBe('That month does not exist. Use 01 to 12.')
  })
})

describe('cvv and name', () => {
  it('accepts exactly three digits', () => {
    expect(validateCvv('123')).toBeNull()
    expect(validateCvv('')).toBe('Enter the CVV.')
    expect(validateCvv('12')).toBe('The CVV is the 3 digits on the back of the card.')
    expect(validateCvv('1234')).toBe('The CVV is the 3 digits on the back of the card.')
    expect(validateCvv('12a')).toBe('The CVV is the 3 digits on the back of the card.')
  })

  it('requires a name', () => {
    expect(validateCardName('Ira Venkataraman')).toBeNull()
    expect(validateCardName('   ')).toBe('Enter the name printed on the card.')
  })
})

describe('isPaymentMethodType', () => {
  it('knows the four methods and nothing else', () => {
    expect(['upi', 'card', 'netbanking', 'cod'].every(isPaymentMethodType)).toBe(true)
    expect(isPaymentMethodType('bitcoin')).toBe(false)
    expect(isPaymentMethodType(null)).toBe(false)
  })
})

describe('isCodAllowed', () => {
  it('allows cash below 5000 only', () => {
    expect(isCodAllowed(0)).toBe(true)
    expect(isCodAllowed(4999)).toBe(true)
    expect(isCodAllowed(5000)).toBe(false)
    expect(isCodAllowed(5001)).toBe(false)
  })
})

describe('paymentMethodLabel', () => {
  it('describes each method without exposing the full card number', () => {
    expect(paymentMethodLabel({ method: 'upi', upiId: ' ira@ybl ' })).toBe('UPI, ira@ybl')
    expect(paymentMethodLabel({ method: 'card', cardNumber: '4242 4242 4242 4242' })).toBe(
      'Visa card ending 4242',
    )
    expect(paymentMethodLabel({ method: 'card', cardNumber: '3782 822463 10005' })).toBe(
      'Card ending 0005',
    )
    expect(paymentMethodLabel({ method: 'netbanking', bankName: 'HDFC Bank' })).toBe(
      'Net banking, HDFC Bank',
    )
    expect(paymentMethodLabel({ method: 'cod' })).toBe('Cash on delivery')
  })
})
