import type { UpiApp } from '@/domain/types'

export const upiApps: UpiApp[] = [
  { id: 'gpay', name: 'Google Pay', handles: ['okhdfcbank', 'okicici', 'okaxis', 'oksbi'] },
  { id: 'phonepe', name: 'PhonePe', handles: ['ybl', 'ibl', 'axl'] },
  { id: 'paytm', name: 'Paytm', handles: ['paytm', 'ptyes', 'ptaxis'] },
]
