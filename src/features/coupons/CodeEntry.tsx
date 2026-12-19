import { useRef, useState, type FormEvent } from 'react'
import { coupons } from '@/data/coupons'
import { validateCode } from '@/domain/coupons'
import type { Coupon, DetailedLine } from '@/domain/types'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'

type CodeEntryProps = {
  lines: DetailedLine[]
  now: Date
  onApply: (coupon: Coupon) => void
}

export function CodeEntry({ lines, now, onApply }: CodeEntryProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  function changeCode(value: string) {
    setCode(value.toUpperCase())
    setError('')
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const result = validateCode(code, coupons, lines, now)
    if (result.ok) {
      onApply(result.coupon)
      return
    }
    setError(result.message)
    input.current?.focus()
  }

  return (
    <form onSubmit={submit} noValidate className="flex items-start gap-3">
      <Field
        ref={input}
        label="Have a code"
        name="coupon-code"
        placeholder="SALVAGE200"
        value={code}
        onChange={(event) => changeCode(event.target.value)}
        error={error || undefined}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        enterKeyHint="go"
        maxLength={24}
        className="min-w-0 flex-1"
      />
      <Button type="submit" variant="ink" className="mt-[22px] shrink-0 [&>span]:h-12">
        Apply
      </Button>
      <p role="alert" className="sr-only">
        {error}
      </p>
    </form>
  )
}
