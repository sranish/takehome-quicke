import type { Address } from '@/domain/types'

export const savedAddresses: Address[] = [
  {
    id: 'addr-home',
    name: 'Ira Venkataraman',
    phone: '9845012736',
    line1: '14, Lakeview Residency',
    line2: '5th Cross, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    tag: 'Home',
  },
  {
    id: 'addr-work',
    name: 'Ira Venkataraman',
    phone: '9845012736',
    line1: 'Unit 3B, Sigma Tech Park',
    line2: 'Whitefield Main Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560066',
    tag: 'Work',
  },
]
