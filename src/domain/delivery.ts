import type { DeliverySlot } from './types'

export const EXPRESS_SLOT_ID = 'express'
const EXPRESS_MINUTES = 60

const WINDOWS = [
  { id: 'day1-morning', dayOffset: 1, endHour: 12, detail: '9 am to 12 pm' },
  { id: 'day1-evening', dayOffset: 1, endHour: 20, detail: '5 pm to 8 pm' },
  { id: 'day2-morning', dayOffset: 2, endHour: 12, detail: '9 am to 12 pm' },
  { id: 'day2-evening', dayOffset: 2, endHour: 20, detail: '5 pm to 8 pm' },
]

const dayFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})
const dayMonthFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const timeFormat = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})
const dateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

function plainSpaces(text: string): string {
  return text.replace(/[\u00a0\u202f]/g, ' ')
}

export function formatDay(date: Date): string {
  return plainSpaces(dayFormat.format(date))
}

export function formatDayMonth(date: Date): string {
  return plainSpaces(dayMonthFormat.format(date))
}

export function formatTime(date: Date): string {
  return plainSpaces(timeFormat.format(date))
}

export function formatDateTime(date: Date): string {
  return plainSpaces(dateTimeFormat.format(date))
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function expressArrival(now: Date): Date {
  return new Date(now.getTime() + EXPRESS_MINUTES * 60 * 1000)
}

export function getDeliverySlots(now: Date): DeliverySlot[] {
  const express: DeliverySlot = {
    id: EXPRESS_SLOT_ID,
    kind: 'express',
    label: 'Express, 60 minutes',
    detail: `Lands by ${formatTime(expressArrival(now))}`,
  }
  const windows: DeliverySlot[] = WINDOWS.map((window) => ({
    ...window,
    kind: 'window',
    label: formatDay(addDays(now, window.dayOffset)),
  }))
  return [express, ...windows]
}

export function estimateDelivery(slot: DeliverySlot, now: Date): Date {
  if (slot.kind === 'express') {
    return expressArrival(now)
  }
  const day = addDays(now, slot.dayOffset)
  day.setHours(slot.endHour, 0, 0, 0)
  return day
}
