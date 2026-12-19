import type { ReactNode } from 'react'
import { RadioCard } from '@/components/ui/RadioCard'
import { formatINR } from '@/domain/money'
import { COD_LIMIT } from '@/domain/pricing'
import type { PaymentMethodType } from '@/domain/types'
import { CardForm } from './CardForm'
import { NetBankingForm } from './NetBankingForm'
import type { PaymentDraft } from './paymentDraft'
import { UpiForm } from './UpiForm'

type MethodOptionProps = {
  value: PaymentMethodType
  selected: PaymentMethodType
  onSelect: (method: PaymentMethodType) => void
  title: string
  description: string
  disabled?: boolean
  children?: ReactNode
}

function MethodOption({
  value,
  selected,
  onSelect,
  title,
  description,
  disabled,
  children,
}: MethodOptionProps) {
  const checked = value === selected

  return (
    <div className="-mt-px first-of-type:mt-0">
      <RadioCard
        name="payment-method"
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
        title={title}
        description={description}
        disabled={disabled}
      />
      {checked && children && (
        <div className="border border-t-0 border-line bg-panel px-4 pt-5 pb-6 sm:px-5">
          {children}
        </div>
      )}
    </div>
  )
}

type PaymentSectionProps = {
  method: PaymentMethodType
  draft: PaymentDraft
  onChange: (patch: Partial<PaymentDraft>) => void
  codAllowed: boolean
  now: Date
}

export function PaymentSection({ method, draft, onChange, codAllowed, now }: PaymentSectionProps) {
  function select(next: PaymentMethodType) {
    onChange({ method: next })
  }

  return (
    <fieldset>
      <legend className="sr-only">Payment method</legend>
      <MethodOption
        value="upi"
        selected={method}
        onSelect={select}
        title="UPI"
        description="Google Pay, PhonePe, Paytm or any UPI ID"
      >
        <UpiForm draft={draft} onChange={onChange} />
      </MethodOption>
      <MethodOption
        value="card"
        selected={method}
        onSelect={select}
        title="Card"
        description="Credit or debit. Visa, Mastercard, RuPay"
      >
        <CardForm draft={draft} onChange={onChange} now={now} />
      </MethodOption>
      <MethodOption
        value="netbanking"
        selected={method}
        onSelect={select}
        title="Net banking"
        description="Pay from your bank account"
      >
        <NetBankingForm draft={draft} onChange={onChange} />
      </MethodOption>
      <MethodOption
        value="cod"
        selected={method}
        onSelect={select}
        title="Cash on delivery"
        description={
          codAllowed
            ? 'Pay the courier when the order lands'
            : `Cash on delivery is for orders under ${formatINR(COD_LIMIT)}`
        }
        disabled={!codAllowed}
      />
    </fieldset>
  )
}
