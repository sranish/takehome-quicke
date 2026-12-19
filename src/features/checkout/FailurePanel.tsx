import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/Button'

type FailurePanelProps = {
  reason: string
  onRetry: () => void
  onChangeMethod: () => void
}

export function FailurePanel({ reason, onRetry, onChangeMethod }: FailurePanelProps) {
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    panel.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div
      ref={panel}
      tabIndex={-1}
      role="alert"
      aria-labelledby="payment-failed"
      className="mt-6 border border-l-[6px] border-alert bg-panel p-4 sm:p-5"
    >
      <h2 id="payment-failed" className="display text-[28px] text-alert">
        Payment failed
      </h2>
      <p className="mt-3 max-w-[62ch] font-medium">{reason}</p>
      <p className="mt-1 text-[14px] text-ink-2">The bag and the details below are untouched.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="ink" onClick={onRetry}>
          Try again
        </Button>
        <Button variant="ghost" onClick={onChangeMethod}>
          Use another method
        </Button>
      </div>
    </div>
  )
}
