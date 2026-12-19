import { describe, expect, it } from 'vitest'
import type { NewAddress } from '@/domain/types'
import { cleanAddress, emptyAddress, validateAddress } from './addressForm'

const valid: NewAddress = {
  name: 'Dev Rao',
  phone: '9876543210',
  line1: '22 Harbour Flats',
  line2: 'Marine Drive',
  city: 'Kochi',
  state: 'Kerala',
  pincode: '682031',
  tag: 'Work',
}

describe('validateAddress', () => {
  it('accepts a complete address', () => {
    expect(validateAddress(valid)).toEqual({})
  })

  it('asks for every field of an empty form', () => {
    expect(Object.keys(validateAddress(emptyAddress))).toEqual([
      'name',
      'phone',
      'line1',
      'line2',
      'city',
      'state',
      'pincode',
    ])
  })

  it('treats whitespace as empty', () => {
    expect(validateAddress({ ...valid, name: '   ' }).name).toBe(
      'Enter the name of the person receiving the order.',
    )
  })

  it('wants exactly 10 digits in the mobile number', () => {
    expect(validateAddress({ ...valid, phone: '98765' }).phone).toBe(
      'A mobile number has 10 digits.',
    )
    expect(validateAddress({ ...valid, phone: '98765432101' }).phone).toBe(
      'A mobile number has 10 digits.',
    )
  })

  it('rejects a mobile number that starts below 6', () => {
    expect(validateAddress({ ...valid, phone: '1234567890' }).phone).toBe(
      'Indian mobile numbers start with 6, 7, 8 or 9.',
    )
  })

  it('wants a 6 digit pincode that does not start with 0', () => {
    expect(validateAddress({ ...valid, pincode: '5600' }).pincode).toBe('A pincode has 6 digits.')
    expect(validateAddress({ ...valid, pincode: '056003' }).pincode).toBe(
      'Pincodes do not start with 0.',
    )
  })
})

describe('cleanAddress', () => {
  it('trims the typed fields', () => {
    expect(cleanAddress({ ...valid, name: '  Dev Rao ', city: ' Kochi ' })).toEqual(valid)
  })
})
