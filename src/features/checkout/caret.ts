import { digitsOnly } from '@/domain/payment'

export function caretAfterDigits(formatted: string, digitCount: number): number {
  if (digitCount === 0) return 0
  let seen = 0
  for (let index = 0; index < formatted.length; index += 1) {
    if (/\d/.test(formatted[index])) seen += 1
    if (seen === digitCount) return index + 1
  }
  return formatted.length
}

export function reformatInput(input: HTMLInputElement, format: (value: string) => string): string {
  const typed = input.value
  const caret = input.selectionStart ?? typed.length
  const formatted = format(typed)
  const nextCaret =
    caret === typed.length
      ? formatted.length
      : caretAfterDigits(formatted, digitsOnly(typed.slice(0, caret)).length)

  input.value = formatted
  input.setSelectionRange(nextCaret, nextCaret)
  return formatted
}
