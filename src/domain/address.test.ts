import { describe, expect, it } from 'vitest'
import { formatPhone } from './address'

describe('formatPhone', () => {
  it('groups a mobile number behind the country code', () => {
    expect(formatPhone('9876543210')).toBe('+91 98765 43210')
  })
})
