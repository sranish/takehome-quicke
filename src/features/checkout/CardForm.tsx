import { useState } from 'react'
import { Field } from '@/components/ui/Field'
import { savedCard } from '@/data/savedCards'
import {
  CARD_NETWORK_NAMES,
  detectNetwork,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  validateCardName,
  validateCardNumber,
  validateCvv,
  validateExpiry,
} from '@/domain/payment'
import { reformatInput } from './caret'
import { ChoiceTile } from './ChoiceTile'
import type { PaymentDraft } from './paymentDraft'

type CardField = 'savedCvv' | 'number' | 'expiry' | 'cvv' | 'name'

type CardFormProps = {
  draft: PaymentDraft
  onChange: (patch: Partial<PaymentDraft>) => void
  now: Date
}

function onlyCvvDigits(value: string): string {
  return digitsOnly(value).slice(0, 3)
}

export function CardForm({ draft, onChange, now }: CardFormProps) {
  const [touched, setTouched] = useState<CardField[]>([])
  const network = detectNetwork(draft.cardNumber)

  const errors: Record<CardField, string | null> = {
    savedCvv: validateCvv(draft.savedCardCvv),
    number: validateCardNumber(draft.cardNumber),
    expiry: validateExpiry(draft.cardExpiry, now),
    cvv: validateCvv(draft.cardCvv),
    name: validateCardName(draft.cardName),
  }

  function touch(field: CardField) {
    setTouched((current) => (current.includes(field) ? current : [...current, field]))
  }

  function errorFor(field: CardField): string | undefined {
    return touched.includes(field) ? (errors[field] ?? undefined) : undefined
  }

  return (
    <fieldset>
      <legend className="sr-only">Card to pay with</legend>
      <ChoiceTile
        name="card-choice"
        value="saved"
        title={`${CARD_NETWORK_NAMES[savedCard.network]} ending ${savedCard.lastFour}`}
        detail={`Expires ${savedCard.expiry}`}
        checked={draft.cardChoice === 'saved'}
        onChange={() => onChange({ cardChoice: 'saved' })}
      />
      {draft.cardChoice === 'saved' && (
        <Field
          label="CVV"
          name="savedCardCvv"
          type="password"
          inputMode="numeric"
          autoComplete="cc-csc"
          maxLength={3}
          hint="The 3 digits on the back. Asked every time, never kept."
          value={draft.savedCardCvv}
          onChange={(event) => onChange({ savedCardCvv: onlyCvvDigits(event.target.value) })}
          onBlur={() => touch('savedCvv')}
          error={errorFor('savedCvv')}
          className="mt-4 mb-5 max-w-[280px]"
        />
      )}
      <ChoiceTile
        name="card-choice"
        value="new"
        title="Another card"
        detail="Visa, Mastercard or RuPay"
        checked={draft.cardChoice === 'new'}
        onChange={() => onChange({ cardChoice: 'new' })}
        className="mt-2"
      />
      {draft.cardChoice === 'new' && (
        <div className="mt-4 grid max-w-[480px] grid-cols-2 gap-x-3 gap-y-5">
          <Field
            label="Card number"
            name="cardNumber"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="0000 0000 0000 0000"
            hint="In this demo, a card ending 0002 is declined."
            value={draft.cardNumber}
            onChange={(event) =>
              onChange({ cardNumber: reformatInput(event.target, formatCardNumber) })
            }
            onBlur={() => touch('number')}
            error={errorFor('number')}
            trailing={
              <span aria-live="polite">
                {network && (
                  <span className="label-mono border border-line bg-ground px-1.5 py-1">
                    {CARD_NETWORK_NAMES[network]}
                  </span>
                )}
              </span>
            }
            className="col-span-2"
          />
          <Field
            label="Expiry"
            name="cardExpiry"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/YY"
            maxLength={7}
            value={draft.cardExpiry}
            onChange={(event) =>
              onChange({ cardExpiry: reformatInput(event.target, formatExpiry) })
            }
            onBlur={() => touch('expiry')}
            error={errorFor('expiry')}
          />
          <Field
            label="CVV"
            name="cardCvv"
            type="password"
            inputMode="numeric"
            autoComplete="cc-csc"
            maxLength={3}
            value={draft.cardCvv}
            onChange={(event) => onChange({ cardCvv: onlyCvvDigits(event.target.value) })}
            onBlur={() => touch('cvv')}
            error={errorFor('cvv')}
          />
          <Field
            label="Name on card"
            name="cardName"
            autoComplete="cc-name"
            value={draft.cardName}
            onChange={(event) => onChange({ cardName: event.target.value })}
            onBlur={() => touch('name')}
            error={errorFor('name')}
            className="col-span-2"
          />
        </div>
      )}
    </fieldset>
  )
}
