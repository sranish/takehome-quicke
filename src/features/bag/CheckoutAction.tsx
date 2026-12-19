import { useEffect, useRef } from 'react'
import { Button, ButtonLink } from '@/components/ui/Button'
import { formatINR } from '@/domain/money'

type CheckoutProps = {
  payable: number
  blockedCount: number
}

function blockedMessage(blockedCount: number): string {
  const lots = blockedCount === 1 ? '1 lot is' : `${blockedCount} lots are`
  return `${lots} out of stock. Pick another option or remove it to check out.`
}

export function PanelCheckout({ payable, blockedCount }: CheckoutProps) {
  const label = `Checkout · ${formatINR(payable)}`

  if (blockedCount > 0) {
    return (
      <div>
        <Button size="lg" disabled className="w-full" aria-describedby="checkout-blocked">
          {label}
        </Button>
        <p id="checkout-blocked" className="mt-3 text-[14px] font-medium text-alert">
          {blockedMessage(blockedCount)}
        </p>
      </div>
    )
  }

  return (
    <ButtonLink to="/checkout" size="lg" className="w-full">
      {label}
    </ButtonLink>
  )
}

export function CheckoutBar({ payable, blockedCount }: CheckoutProps) {
  const bar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const height = bar.current?.offsetHeight ?? 0
    document.documentElement.style.setProperty('--toast-offset', `${height}px`)
    return () => {
      document.documentElement.style.removeProperty('--toast-offset')
    }
  }, [blockedCount])

  return (
    <div
      ref={bar}
      className="fixed inset-x-0 bottom-(--footer-h) z-30 border-t border-line bg-ground"
    >
      {blockedCount > 0 && (
        <p
          id="checkout-blocked"
          className="mx-auto max-w-content px-4 pt-2 text-[13px] font-medium text-alert sm:px-6"
        >
          {blockedMessage(blockedCount)}
        </p>
      )}
      <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-4 px-4 sm:px-6">
        <p>
          <span className="label-mono block text-ink-2">Payable</span>
          <span className="display mt-1 block text-[28px] tabular-nums">{formatINR(payable)}</span>
        </p>
        {blockedCount > 0 ? (
          <Button disabled aria-describedby="checkout-blocked">
            Checkout
          </Button>
        ) : (
          <ButtonLink to="/checkout" className="min-w-36">
            Checkout
          </ButtonLink>
        )}
      </div>
    </div>
  )
}
