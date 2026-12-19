import { describe, expect, it } from 'vitest'
import { formatCardNumber, formatExpiry } from '@/domain/payment'
import { caretAfterDigits, reformatInput } from './caret'

function inputWith(value: string, caret: number): HTMLInputElement {
  const input = document.createElement('input')
  input.value = value
  input.setSelectionRange(caret, caret)
  return input
}

describe('caretAfterDigits', () => {
  it('stays at the start when no digit sits before the caret', () => {
    expect(caretAfterDigits('4242 4242', 0)).toBe(0)
  })

  it('lands right after the counted digit and skips the spaces before it', () => {
    expect(caretAfterDigits('4242 4242', 4)).toBe(4)
    expect(caretAfterDigits('4242 4242', 5)).toBe(6)
  })

  it('falls back to the end when there are fewer digits', () => {
    expect(caretAfterDigits('4242', 9)).toBe(4)
  })
})

describe('reformatInput', () => {
  it('keeps a caret that was at the end at the end', () => {
    const input = inputWith('42424', 5)
    expect(reformatInput(input, formatCardNumber)).toBe('4242 4')
    expect(input.selectionStart).toBe(6)
  })

  it('keeps the caret in place when a digit is typed in the middle', () => {
    const input = inputWith('42942 4242', 3)
    expect(reformatInput(input, formatCardNumber)).toBe('4294 2424 2')
    expect(input.selectionStart).toBe(3)
  })

  it('steps over the space when the caret crosses a group', () => {
    const input = inputWith('42429 4242', 5)
    expect(reformatInput(input, formatCardNumber)).toBe('4242 9424 2')
    expect(input.selectionStart).toBe(6)
  })

  it('puts the caret after the padded month in an expiry', () => {
    const input = inputWith('5', 1)
    expect(reformatInput(input, formatExpiry)).toBe('05')
    expect(input.selectionStart).toBe(2)
  })
})
