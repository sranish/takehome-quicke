import type { Bank } from '@/domain/types'

export const popularBanks: Bank[] = [
  { id: 'sbi', name: 'State Bank of India' },
  { id: 'hdfc', name: 'HDFC Bank' },
  { id: 'icici', name: 'ICICI Bank' },
  { id: 'axis', name: 'Axis Bank' },
  { id: 'kotak', name: 'Kotak Mahindra Bank' },
  { id: 'pnb', name: 'Punjab National Bank' },
]

export const allBanks: Bank[] = [
  ...popularBanks,
  { id: 'bob', name: 'Bank of Baroda' },
  { id: 'boi', name: 'Bank of India' },
  { id: 'canara', name: 'Canara Bank' },
  { id: 'central', name: 'Central Bank of India' },
  { id: 'federal', name: 'Federal Bank' },
  { id: 'idfc', name: 'IDFC FIRST Bank' },
  { id: 'indian', name: 'Indian Bank' },
  { id: 'iob', name: 'Indian Overseas Bank' },
  { id: 'indusind', name: 'IndusInd Bank' },
  { id: 'uco', name: 'UCO Bank' },
  { id: 'union', name: 'Union Bank of India' },
  { id: 'yes', name: 'Yes Bank' },
]
