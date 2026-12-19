import type { NewAddress } from '@/domain/types'

export type AddressField = 'name' | 'phone' | 'line1' | 'line2' | 'city' | 'state' | 'pincode'

export type AddressErrors = Partial<Record<AddressField, string>>

export const ADDRESS_FIELDS: AddressField[] = [
  'name',
  'phone',
  'line1',
  'line2',
  'city',
  'state',
  'pincode',
]

export const emptyAddress: NewAddress = {
  name: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  tag: 'Home',
}

export function normalisePhone(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (digits.length <= 10) return digits
  return digits.replace(/^(91|0)/, '').slice(0, 10)
}

function phoneError(phone: string): string | undefined {
  if (phone === '') return 'Enter a mobile number.'
  if (!/^\d{10}$/.test(phone)) return 'A mobile number has 10 digits.'
  if (!/^[6-9]/.test(phone)) return 'Indian mobile numbers start with 6, 7, 8 or 9.'
  return undefined
}

function pincodeError(pincode: string): string | undefined {
  if (pincode === '') return 'Enter the pincode.'
  if (!/^\d{6}$/.test(pincode)) return 'A pincode has 6 digits.'
  if (pincode.startsWith('0')) return 'Pincodes do not start with 0.'
  return undefined
}

export function cleanAddress(address: NewAddress): NewAddress {
  return {
    name: address.name.trim(),
    phone: address.phone.trim(),
    line1: address.line1.trim(),
    line2: address.line2.trim(),
    city: address.city.trim(),
    state: address.state,
    pincode: address.pincode.trim(),
    tag: address.tag,
  }
}

export function validateAddress(input: NewAddress): AddressErrors {
  const address = cleanAddress(input)
  const errors: AddressErrors = {}

  if (address.name === '') errors.name = 'Enter the name of the person receiving the order.'
  const phone = phoneError(address.phone)
  if (phone) errors.phone = phone
  if (address.line1 === '') errors.line1 = 'Enter the flat, house or building.'
  if (address.line2 === '') errors.line2 = 'Enter the street and area.'
  if (address.city === '') errors.city = 'Enter the city.'
  if (address.state === '') errors.state = 'Choose a state.'
  const pincode = pincodeError(address.pincode)
  if (pincode) errors.pincode = pincode

  return errors
}
