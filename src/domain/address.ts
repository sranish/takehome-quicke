import type { Address } from './types'

const TEXT_FIELDS = ['id', 'name', 'phone', 'line1', 'line2', 'city', 'state', 'pincode'] as const

export function isAddress(value: unknown): value is Address {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    TEXT_FIELDS.every((field) => typeof candidate[field] === 'string') &&
    (candidate.tag === 'Home' || candidate.tag === 'Work')
  )
}

export function formatPhone(phone: string): string {
  return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`
}

export function streetLine(address: Address): string {
  return [address.line1, address.line2].filter((line) => line.trim() !== '').join(', ')
}

export function cityLine(address: Address): string {
  return `${address.city}, ${address.state} ${address.pincode}`
}
