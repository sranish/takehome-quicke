import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { RadioCard, RadioGroup } from '@/components/ui/RadioCard'
import { Sheet } from '@/components/ui/Sheet'
import { formatPhone } from '@/domain/address'
import type { Address, NewAddress } from '@/domain/types'
import { useCheckout } from '@/store/checkout'
import { AddressForm } from './AddressForm'

function streetLine(address: Address): string {
  return `${address.line1}, ${address.line2}`
}

function cityLine(address: Address): string {
  return `${address.city}, ${address.state} ${address.pincode}`
}

export function useSelectedAddress(): Address {
  const addresses = useCheckout((state) => state.addresses)
  const selectedId = useCheckout((state) => state.selectedAddressId)
  return addresses.find((address) => address.id === selectedId) ?? addresses[0]
}

export function AddressSection() {
  const addresses = useCheckout((state) => state.addresses)
  const selectAddress = useCheckout((state) => state.selectAddress)
  const addAddress = useCheckout((state) => state.addAddress)
  const selected = useSelectedAddress()
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<'list' | 'form'>('list')
  const [formKey, setFormKey] = useState(0)

  function openList() {
    setView('list')
    setOpen(true)
  }

  function openForm() {
    setFormKey((key) => key + 1)
    setView('form')
    setOpen(true)
  }

  function handleSave(address: NewAddress) {
    addAddress(address)
    setOpen(false)
  }

  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <address className="not-italic">
          <p className="label-mono text-ink-2">{selected.tag}</p>
          <p className="mt-2 text-[17px] font-semibold">{selected.name}</p>
          <p className="mt-1 text-ink-2">
            {streetLine(selected)}
            <br />
            {cityLine(selected)}
          </p>
          <p className="mt-1 text-ink-2 tabular-nums">{formatPhone(selected.phone)}</p>
        </address>
        <div className="flex shrink-0 gap-2">
          <Button variant="ghost" onClick={openList}>
            Change
          </Button>
          <Button variant="ghost" onClick={openForm}>
            Add new
          </Button>
        </div>
      </div>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={view === 'list' ? 'Deliver to' : 'New address'}
      >
        {view === 'list' ? (
          <>
            <RadioGroup legend="Saved addresses">
              {addresses.map((address) => (
                <RadioCard
                  key={address.id}
                  name="saved-address"
                  value={address.id}
                  checked={address.id === selected.id}
                  onChange={selectAddress}
                  title={address.name}
                  description={`${streetLine(address)}, ${cityLine(address)}`}
                  trailing={<span className="label-mono text-ink-2">{address.tag}</span>}
                />
              ))}
            </RadioGroup>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="ink" className="min-w-44" onClick={() => setOpen(false)}>
                Deliver here
              </Button>
              <Button variant="ghost" onClick={openForm}>
                Add new address
              </Button>
            </div>
          </>
        ) : (
          <AddressForm key={formKey} onSave={handleSave} onCancel={() => setOpen(false)} />
        )}
      </Sheet>
    </>
  )
}
