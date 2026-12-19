import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { pay } from '@/api/payments'
import PageTitle from '@/components/layout/PageTitle'
import { SPLIT_COLUMNS } from '@/components/layout/splitColumns'
import { PriceManifest } from '@/components/order/PriceManifest'
import { Button } from '@/components/ui/Button'
import { cx } from '@/components/ui/cx'
import { Icon } from '@/components/ui/Icon'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { getDeliverySlots } from '@/domain/delivery'
import { formatINR } from '@/domain/money'
import { buildOrder } from '@/domain/order'
import { isCodAllowed } from '@/domain/payment'
import type { DetailedLine, Order, PaymentMethodType, Totals } from '@/domain/types'
import { useHeightVariable } from '@/hooks/useHeightVariable'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useBag } from '@/store/bag'
import { useCheckout } from '@/store/checkout'
import { AddressSection, useSelectedAddress } from './AddressSection'
import { FailurePanel } from './FailurePanel'
import { OrderLines } from './OrderLines'
import { createDraft, readPayment, resolveMethod, type PaymentDraft } from './paymentDraft'
import { PaymentSection } from './PaymentSection'
import { SlotSection } from './SlotSection'

const PAYMENT_FORM_ID = 'checkout-payment'
const PAY_STATUS_ID = 'checkout-pay-status'
const BAG_CHANGED =
  'The bag changed while the payment was processing, so no order was placed. Check the total and pay again.'

type CheckoutFlowProps = {
  lines: DetailedLine[]
  totals: Totals
  couponCode: string | null
  onPaid: (order: Order, method: PaymentMethodType) => void
}

function lotsLabel(count: number): string {
  return count === 1 ? '1 lot' : `${count} lots`
}

function TrustLine({ className }: { className?: string }) {
  return (
    <p className={cx('flex items-start gap-2 text-[13px] text-ink-2', className)}>
      <Icon name="lock" size={16} className="mt-px shrink-0" />
      Mock checkout. No real payment is taken and card details are never stored.
    </p>
  )
}

function PayBar({ amount, children }: { amount: string; children: ReactNode }) {
  const bar = useHeightVariable<HTMLDivElement>('--toast-offset')

  return (
    <div
      ref={bar}
      className="fixed inset-x-0 bottom-(--footer-h) z-30 border-t border-line bg-ground"
    >
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-x-4 px-4 py-3 sm:px-6">
        <p>
          <span className="label-mono block text-ink-2">Amount payable</span>
          <span className="display mt-1 block text-[28px] tabular-nums">{amount}</span>
        </p>
        {children}
      </div>
    </div>
  )
}

export function CheckoutFlow({ lines, totals, couponCode, onPaid }: CheckoutFlowProps) {
  const isDesktop = useMediaQuery('(width >= 900px)')
  const [now] = useState(() => new Date())
  const slots = getDeliverySlots(now)
  const slotId = useCheckout((state) => state.slotId)
  const setSlot = useCheckout((state) => state.setSlot)
  const slot = slots.find((candidate) => candidate.id === slotId) ?? slots[0]
  const address = useSelectedAddress()
  const lastMethod = useCheckout((state) => state.lastMethod)

  const [draft, setDraft] = useState(() => createDraft(lastMethod))
  const [processing, setProcessing] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const inFlight = useRef(false)
  const mounted = useRef(false)
  const payButton = useRef<HTMLButtonElement>(null)
  const paymentSection = useRef<HTMLElement>(null)

  const codAllowed = isCodAllowed(totals.payable)
  const method = resolveMethod(draft.method, codAllowed)
  const payment = readPayment(method, draft, now)
  const amount = formatINR(totals.payable)
  const summaryLabel = `Order summary · ${lotsLabel(lines.length)}`

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  function updateDraft(patch: Partial<PaymentDraft>) {
    setDraft((current) => ({ ...current, ...patch }))
  }

  async function submitPayment() {
    if (inFlight.current || !payment.ready) return
    inFlight.current = true
    setFailure(null)
    setProcessing(true)

    const bagAtPay = useBag.getState()
    const result = await pay(payment.request)
    if (!mounted.current) return

    const bagNow = useBag.getState()
    const bagChanged = bagNow.lines !== bagAtPay.lines || bagNow.couponCode !== bagAtPay.couponCode

    if (!result.ok || bagChanged) {
      inFlight.current = false
      setProcessing(false)
      setFailure(result.ok ? BAG_CHANGED : result.reason)
      return
    }

    const order = buildOrder({
      id: result.orderId,
      lines,
      totals,
      couponCode,
      methodLabel: payment.label,
      address,
      slot,
      now: new Date(),
    })
    onPaid(order, method)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submitPayment()
  }

  function retry() {
    if (!payment.ready) {
      changeMethod()
      return
    }
    payButton.current?.focus()
    void submitPayment()
  }

  function changeMethod() {
    const section = paymentSection.current
    section?.scrollIntoView()
    section
      ?.querySelector<HTMLInputElement>('input[name="payment-method"]:checked')
      ?.focus({ preventScroll: true })
    setFailure(null)
  }

  function payLabel(): string {
    if (processing) return 'Processing'
    return method === 'cod' ? `Place order · ${amount}` : `Pay ${amount}`
  }

  function statusText(): string {
    if (processing) return 'Processing payment. Do not refresh.'
    return payment.ready ? '' : payment.missing
  }

  const payControls = (
    <>
      <Button
        ref={payButton}
        type="submit"
        form={PAYMENT_FORM_ID}
        size={isDesktop ? 'lg' : 'md'}
        loading={processing}
        disabled={!processing && !payment.ready}
        aria-describedby={PAY_STATUS_ID}
        className={isDesktop ? 'w-full' : 'min-w-40'}
      >
        {payLabel()}
      </Button>
      <p
        id={PAY_STATUS_ID}
        role="status"
        className={cx(
          'text-[14px]',
          processing ? 'font-semibold' : 'text-ink-2',
          isDesktop ? 'mt-3 min-h-5' : 'mt-2 w-full empty:hidden',
        )}
      >
        {statusText()}
      </p>
    </>
  )

  return (
    <div className="mx-auto max-w-content px-4 pb-36 sm:px-6 md:pb-0">
      <PageTitle
        calm
        index="04"
        label="Checkout"
        title="Settlement"
        meta={
          <Link
            to="/bag"
            inert={processing}
            className={cx(
              'inline-flex min-h-11 items-center gap-2 font-medium',
              processing && 'opacity-50',
            )}
          >
            <Icon name="arrow-left" size={14} />
            Back to bag
          </Link>
        }
      />

      {failure && <FailurePanel reason={failure} onRetry={retry} onChangeMethod={changeMethod} />}

      {!isDesktop && (
        <details className="group border-b border-line">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <span className="label-mono font-medium">{summaryLabel}</span>
            <span className="flex items-center gap-2 font-semibold tabular-nums">
              {amount}
              <Icon name="chevron-down" size={16} className="group-open:rotate-180" />
            </span>
          </summary>
          <OrderLines lines={lines} className="border-t border-line-soft" />
          <div className="pt-4 pb-6">
            <PriceManifest compact />
          </div>
        </details>
      )}

      <div className={SPLIT_COLUMNS}>
        <div
          inert={processing}
          className={cx(
            'pb-12 transition-opacity duration-120 md:pr-10 md:pb-20',
            processing && 'opacity-50',
          )}
        >
          <div className="md:max-w-[680px]">
            <section className="pt-8">
              <SectionLabel index="01" className="mb-6">
                Address
              </SectionLabel>
              <AddressSection />
            </section>

            <section className="pt-12">
              <SectionLabel index="02" className="mb-6">
                Delivery
              </SectionLabel>
              <SlotSection slots={slots} selectedId={slot.id} onSelect={setSlot} />
            </section>

            <section ref={paymentSection} className="scroll-mt-4 pt-12">
              <SectionLabel index="03" className="mb-6">
                Payment
              </SectionLabel>
              <form id={PAYMENT_FORM_ID} noValidate onSubmit={handleSubmit}>
                <PaymentSection
                  method={method}
                  draft={draft}
                  onChange={updateDraft}
                  codAllowed={codAllowed}
                  now={now}
                />
              </form>
            </section>

            {!isDesktop && <TrustLine className="mt-8" />}
          </div>
        </div>

        {isDesktop && (
          <aside aria-label="Order summary" className="border-l border-line pl-10">
            <div className="sticky top-(--header-h) flex max-h-[calc(100dvh-var(--header-h)-var(--footer-h))] flex-col pt-8 pb-6">
              <h2 id="checkout-summary" className="label-mono shrink-0 font-medium">
                {summaryLabel}
              </h2>
              <OrderLines
                lines={lines}
                className="mt-3 max-h-[300px] min-h-24 shrink overflow-y-auto border-y border-line-soft"
              />
              <div className="shrink-0 pt-5">
                <PriceManifest compact headingId="checkout-summary" />
                <div className="mt-5">{payControls}</div>
                <TrustLine className="mt-3" />
              </div>
            </div>
          </aside>
        )}
      </div>

      {!isDesktop && <PayBar amount={amount}>{payControls}</PayBar>}
    </div>
  )
}
