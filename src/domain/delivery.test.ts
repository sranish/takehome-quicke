import { describe, expect, it } from 'vitest'
import { NOW } from '@/domain/fixtures'
import {
  estimateDelivery,
  formatDateTime,
  formatDay,
  formatDayMonth,
  formatTime,
  getDeliverySlots,
} from './delivery'

describe('date formatting', () => {
  it('formats dates the Indian way', () => {
    expect(formatDay(NOW)).toBe('Sat, 19 Dec')
    expect(formatDayMonth(NOW)).toBe('19 Dec')
    expect(formatTime(NOW)).toBe('4:05 pm')
    expect(formatDateTime(NOW)).toBe('19 Dec 2026, 4:05 pm')
  })
})

describe('getDeliverySlots', () => {
  const slots = getDeliverySlots(NOW)

  it('offers express first', () => {
    expect(slots[0]).toEqual({
      id: 'express',
      kind: 'express',
      label: 'Express, 60 minutes',
      detail: 'Lands by 5:05 pm',
    })
  })

  it('follows with windows on the next two days', () => {
    expect(slots.slice(1).map((slot) => `${slot.label}, ${slot.detail}`)).toEqual([
      'Sun, 20 Dec, 9 am to 12 pm',
      'Sun, 20 Dec, 5 pm to 8 pm',
      'Mon, 21 Dec, 9 am to 12 pm',
      'Mon, 21 Dec, 5 pm to 8 pm',
    ])
  })

  it('rolls over the month and year', () => {
    const newYearsEve = new Date(2026, 11, 31, 23, 30)
    const [express, tomorrow] = getDeliverySlots(newYearsEve)
    expect(tomorrow.label).toBe('Fri, 1 Jan')
    expect(formatDateTime(estimateDelivery(express, newYearsEve))).toBe('1 Jan 2027, 12:30 am')
  })
})

describe('estimateDelivery', () => {
  const slots = getDeliverySlots(NOW)

  it('lands express one hour from now', () => {
    expect(estimateDelivery(slots[0], NOW)).toEqual(new Date(2026, 11, 19, 17, 5))
  })

  it('lands a window by the end of that window', () => {
    expect(estimateDelivery(slots[1], NOW)).toEqual(new Date(2026, 11, 20, 12, 0))
    expect(estimateDelivery(slots[4], NOW)).toEqual(new Date(2026, 11, 21, 20, 0))
  })
})
