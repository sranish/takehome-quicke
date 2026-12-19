import { describe, expect, it } from 'vitest'
import { plural } from './plural'

describe('plural', () => {
  it('keeps the noun singular for exactly one', () => {
    expect(plural(1, 'item')).toBe('1 item')
  })

  it('adds an s for zero and for many', () => {
    expect(plural(0, 'lot')).toBe('0 lots')
    expect(plural(12, 'item')).toBe('12 items')
  })
})
