import type { CardNetwork } from '@/domain/types'

export type SavedCard = {
  id: string
  network: CardNetwork
  lastFour: string
  expiry: string
  holder: string
}

export const savedCard: SavedCard = {
  id: 'card-visa-4242',
  network: 'visa',
  lastFour: '4242',
  expiry: '08/29',
  holder: 'Ira Venkataraman',
}
