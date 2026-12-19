import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { indianStates } from '@/data/states'
import { digitsOnly } from '@/domain/payment'
import type { NewAddress } from '@/domain/types'
import {
  ADDRESS_FIELDS,
  cleanAddress,
  emptyAddress,
  normalisePhone,
  validateAddress,
  type AddressField,
} from './addressForm'
import { ChoiceTile } from './ChoiceTile'
import { SelectField } from './SelectField'

type AddressFormProps = {
  onSave: (address: NewAddress) => void
  onCancel: () => void
}

export function AddressForm({ onSave, onCancel }: AddressFormProps) {
  const [values, setValues] = useState<NewAddress>(emptyAddress)
  const [touched, setTouched] = useState<AddressField[]>([])
  const [submitted, setSubmitted] = useState(false)
  const errors = validateAddress(values)

  function set(patch: Partial<NewAddress>) {
    setValues((current) => ({ ...current, ...patch }))
  }

  function touch(field: AddressField) {
    setTouched((current) => (current.includes(field) ? current : [...current, field]))
  }

  function errorFor(field: AddressField): string | undefined {
    return submitted || touched.includes(field) ? errors[field] : undefined
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const firstInvalid = ADDRESS_FIELDS.find((field) => errors[field])
    if (!firstInvalid) {
      onSave(cleanAddress(values))
      return
    }
    setSubmitted(true)
    const control = event.currentTarget.elements.namedItem(firstInvalid)
    if (control instanceof HTMLElement) control.focus()
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      <Field
        label="Full name"
        name="name"
        aria-required="true"
        maxLength={60}
        autoComplete="name"
        value={values.name}
        onChange={(event) => set({ name: event.target.value })}
        onBlur={() => touch('name')}
        error={errorFor('name')}
        className="sm:col-span-2"
      />
      <Field
        label="Mobile number"
        name="phone"
        aria-required="true"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        hint="10 digits. The courier calls this number."
        value={values.phone}
        onChange={(event) => set({ phone: normalisePhone(event.target.value) })}
        onBlur={() => touch('phone')}
        error={errorFor('phone')}
        className="sm:col-span-2"
      />
      <Field
        label="Flat, house, building"
        name="line1"
        aria-required="true"
        maxLength={80}
        autoComplete="address-line1"
        value={values.line1}
        onChange={(event) => set({ line1: event.target.value })}
        onBlur={() => touch('line1')}
        error={errorFor('line1')}
        className="sm:col-span-2"
      />
      <Field
        label="Street and area"
        name="line2"
        aria-required="true"
        maxLength={80}
        autoComplete="address-line2"
        value={values.line2}
        onChange={(event) => set({ line2: event.target.value })}
        onBlur={() => touch('line2')}
        error={errorFor('line2')}
        className="sm:col-span-2"
      />
      <Field
        label="City"
        name="city"
        aria-required="true"
        maxLength={40}
        autoComplete="address-level2"
        value={values.city}
        onChange={(event) => set({ city: event.target.value })}
        onBlur={() => touch('city')}
        error={errorFor('city')}
      />
      <Field
        label="Pincode"
        name="pincode"
        aria-required="true"
        inputMode="numeric"
        autoComplete="postal-code"
        value={values.pincode}
        onChange={(event) => set({ pincode: digitsOnly(event.target.value).slice(0, 6) })}
        onBlur={() => touch('pincode')}
        error={errorFor('pincode')}
      />
      <SelectField
        label="State"
        name="state"
        aria-required="true"
        autoComplete="address-level1"
        value={values.state}
        onChange={(event) => set({ state: event.target.value })}
        onBlur={() => touch('state')}
        error={errorFor('state')}
        className="sm:col-span-2"
      >
        <option value="">Choose a state</option>
        {indianStates.map((state) => (
          <option key={state} value={state}>
            {state}
          </option>
        ))}
      </SelectField>
      <fieldset className="sm:col-span-2">
        <legend className="label-mono mb-2">Save as</legend>
        <div className="grid grid-cols-2 gap-2">
          <ChoiceTile
            name="address-tag"
            value="Home"
            title="Home"
            checked={values.tag === 'Home'}
            onChange={() => set({ tag: 'Home' })}
          />
          <ChoiceTile
            name="address-tag"
            value="Work"
            title="Work"
            checked={values.tag === 'Work'}
            onChange={() => set({ tag: 'Work' })}
          />
        </div>
      </fieldset>
      <div className="mt-2 flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit" variant="ink" className="min-w-44">
          Save address
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
