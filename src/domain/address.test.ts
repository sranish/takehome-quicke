import { describe, expect, it } from 'vitest'
import { savedAddresses } from '@/data/addresses'
import { cityLine, formatPhone, isAddress, streetLine } from './address'

const home = savedAddresses[0]

describe('formatPhone', () => {
  it('groups a mobile number behind the country code', () => {
    expect(formatPhone('9876543210')).toBe('+91 98765 43210')
  })
})

describe('streetLine', () => {
  it('joins both address lines', () => {
    expect(streetLine(home)).toBe('14, Lakeview Residency, 5th Cross, Indiranagar')
  })

  it('skips an empty second line', () => {
    expect(streetLine({ ...home, line2: ' ' })).toBe('14, Lakeview Residency')
  })
})

describe('cityLine', () => {
  it('reads city, state and pincode', () => {
    expect(cityLine(home)).toBe('Bengaluru, Karnataka 560038')
  })
})

describe('isAddress', () => {
  it('accepts a complete address', () => {
    expect(isAddress(home)).toBe(true)
  })

  it('rejects missing fields, wrong types and unknown tags', () => {
    expect(isAddress({ id: 'a' })).toBe(false)
    expect(isAddress({ ...home, phone: 9845012736 })).toBe(false)
    expect(isAddress({ ...home, tag: 'Moon' })).toBe(false)
    expect(isAddress(null)).toBe(false)
    expect(isAddress('addr-home')).toBe(false)
  })
})
