import { allBanks, popularBanks } from '@/data/banks'
import { ChoiceTile } from './ChoiceTile'
import type { PaymentDraft } from './paymentDraft'
import { SelectField } from './SelectField'

type NetBankingFormProps = {
  draft: PaymentDraft
  onChange: (patch: Partial<PaymentDraft>) => void
}

export function NetBankingForm({ draft, onChange }: NetBankingFormProps) {
  function choose(bankId: string) {
    onChange({ bankId })
  }

  return (
    <>
      <fieldset>
        <legend className="label-mono mb-3">Popular banks</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {popularBanks.map((bank) => (
            <ChoiceTile
              key={bank.id}
              name="popular-bank"
              value={bank.id}
              title={bank.name}
              checked={draft.bankId === bank.id}
              onChange={choose}
            />
          ))}
        </div>
      </fieldset>
      <SelectField
        label="All banks"
        name="bank"
        value={draft.bankId}
        onChange={(event) => choose(event.target.value)}
        className="mt-5 max-w-[420px]"
      >
        <option value="">Choose a bank</option>
        {allBanks.map((bank) => (
          <option key={bank.id} value={bank.id}>
            {bank.name}
          </option>
        ))}
      </SelectField>
    </>
  )
}
