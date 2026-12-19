import { useState } from 'react'
import { Field } from '@/components/ui/Field'
import { upiApps } from '@/data/upiApps'
import { validateUpi } from '@/domain/payment'
import { ChoiceTile } from './ChoiceTile'
import { UPI_ID_CHOICE, type PaymentDraft } from './paymentDraft'

type UpiFormProps = {
  draft: PaymentDraft
  onChange: (patch: Partial<PaymentDraft>) => void
}

export function UpiForm({ draft, onChange }: UpiFormProps) {
  const [touched, setTouched] = useState(false)
  const app = upiApps.find((candidate) => candidate.id === draft.upiChoice)
  const error = touched ? validateUpi(draft.upiId) : null

  function choose(upiChoice: string) {
    onChange({ upiChoice })
  }

  return (
    <>
      <fieldset>
        <legend className="sr-only">UPI app or UPI ID</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {upiApps.map((option) => (
            <ChoiceTile
              key={option.id}
              name="upi-choice"
              value={option.id}
              title={option.name}
              checked={draft.upiChoice === option.id}
              onChange={choose}
            />
          ))}
          <ChoiceTile
            name="upi-choice"
            value={UPI_ID_CHOICE}
            title="UPI ID"
            checked={!app}
            onChange={choose}
          />
        </div>
      </fieldset>
      {app ? (
        <p className="mt-4 text-[14px] text-ink-2">
          A payment request goes to {app.name} on your phone. Approve it there.
        </p>
      ) : (
        <Field
          label="UPI ID"
          name="upiId"
          placeholder="name@bank"
          hint="Looks like name@bank. In this demo, fail@upi is declined."
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={draft.upiId}
          onChange={(event) => onChange({ upiId: event.target.value })}
          onBlur={() => setTouched(true)}
          error={error ?? undefined}
          className="mt-5 max-w-[420px]"
        />
      )}
    </>
  )
}
