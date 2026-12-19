import { useRef, useState, type ReactNode } from 'react'
import { formatINR } from '@/domain/money'
import { FreeDeliveryMeter } from '@/components/order/FreeDeliveryMeter'
import { LineThumb } from '@/components/order/LineThumb'
import { PriceManifest } from '@/components/order/PriceManifest'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field } from '@/components/ui/Field'
import { Icon, type IconName } from '@/components/ui/Icon'
import { IconButton, IconLink } from '@/components/ui/IconButton'
import { Manifest, ManifestRow, ManifestTotal } from '@/components/ui/Manifest'
import { Plate } from '@/components/ui/Plate'
import { Popover } from '@/components/ui/Popover'
import { Price } from '@/components/ui/Price'
import { RadioCard, RadioGroup } from '@/components/ui/RadioCard'
import { Rule } from '@/components/ui/Rule'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { Sheet } from '@/components/ui/Sheet'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { Stepper } from '@/components/ui/Stepper'
import { toast } from '@/components/ui/Toast'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useTotals } from '@/hooks/useTotals'

const icons: IconName[] = [
  'bag',
  'heart',
  'heart-filled',
  'search',
  'close',
  'plus',
  'minus',
  'check',
  'chevron-down',
  'chevron-right',
  'arrow-left',
  'arrow-right',
  'copy',
  'trash',
  'lock',
  'pin',
  'clock',
]

const sizes = ['S', 'M', 'L', 'XL']

const plateFront =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3Crect width='400' height='500' fill='%23c9c9c9'/%3E%3Cpath d='M90 380 150 120l120-30 60 250-110 80z' fill='%23707070'/%3E%3Cpath d='M150 120l120-30-40 150z' fill='%23a0a0a0'/%3E%3Cpath d='M90 380l140-140 100 100-110 80z' fill='%23454545'/%3E%3C/svg%3E"

const plateBack =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3Crect width='400' height='500' fill='%23c9c9c9'/%3E%3Cpath d='M70 300 200 90l140 190-120 150z' fill='%23585858'/%3E%3Cpath d='M200 90l140 190-150-20z' fill='%23909090'/%3E%3C/svg%3E"

function Block({ index, title, children }: { index: string; title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <SectionLabel index={index}>{title}</SectionLabel>
      <div className="mt-6">{children}</div>
    </section>
  )
}

export default function KitScreen() {
  const [qty, setQty] = useState(1)
  const [size, setSize] = useState('M')
  const [method, setMethod] = useState('upi')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [popoverOpen, setPopoverOpen] = useState(false)
  const popoverTrigger = useRef<HTMLButtonElement>(null)
  const wide = useMediaQuery('(width >= 900px)')
  const { lines, totals, coupon } = useTotals()

  return (
    <div className="mx-auto max-w-content px-4 pb-24 pt-8 sm:px-6">
      <p className="label-mono">Dev / not linked from the store</p>
      <h1 className="display mt-2 text-[clamp(56px,10vw,120px)] font-black">
        <span className="slant">Parts kit</span>
      </h1>

      <Block index="01" title="Icons">
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] border-l border-t border-line-soft">
          {icons.map((name) => (
            <li
              key={name}
              className="flex flex-col items-start gap-3 border-b border-r border-line-soft p-3"
            >
              <Icon name={name} size={24} />
              <span className="label-mono text-ink-2">{name}</span>
            </li>
          ))}
        </ul>
      </Block>

      <Block index="02" title="Buttons">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col items-start gap-4">
            <Button size="lg">Pay {formatINR(12499)}</Button>
            <div className="flex flex-wrap items-center gap-4">
              <Button>Add to bag</Button>
              <Button loading>Paying</Button>
              <Button disabled>Sold out</Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="ink">Place order</Button>
              <Button variant="ink" loading>
                Placing
              </Button>
              <Button variant="ink" disabled>
                Place order
              </Button>
            </div>
          </div>
          <div className="flex flex-col items-start gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="ghost">Apply code</Button>
              <Button variant="ghost" loading>
                Checking
              </Button>
              <Button variant="ghost" disabled>
                Apply code
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <Button variant="link">Remove</Button>
              <Button variant="link" disabled>
                Remove
              </Button>
              <ButtonLink variant="link" to="/">
                Back to lots
              </ButtonLink>
            </div>
            <ButtonLink to="/bag" className="w-full">
              Go to bag
              <Icon name="arrow-right" />
            </ButtonLink>
          </div>
        </div>
      </Block>

      <Block index="03" title="Icon buttons">
        <div className="flex flex-wrap items-center gap-2">
          <IconLink to="/bag" icon="bag" aria-label="Bag, 3 items" count={3} />
          <IconButton icon="heart" aria-label="Wishlist, 12 lots" count={12} />
          <IconButton icon="heart-filled" aria-label="Remove from wishlist" />
          <IconButton icon="search" aria-label="Search lots" />
          <IconButton icon="trash" aria-label="Remove line" />
          <IconButton icon="copy" aria-label="Copy code" />
        </div>
      </Block>

      <div className="grid gap-x-12 md:grid-cols-[1fr_1.2fr]">
        <Block index="04" title="Fields">
          <div className="flex flex-col gap-6">
            <Field label="Full name" placeholder="As on the doorbell" autoComplete="name" />
            <Field
              label="UPI ID"
              hint="Looks like name@bank."
              defaultValue="anish@okaxis"
              inputMode="email"
              autoComplete="off"
            />
            <Field
              label="Card number"
              defaultValue="4111 1111 1111 1111"
              inputMode="numeric"
              autoComplete="cc-number"
              trailing={<span className="label-mono border border-line px-1.5 py-1">Visa</span>}
            />
            <Field
              label="UPI ID"
              defaultValue="anish"
              error="That UPI ID is missing its handle. It should look like name@bank."
            />
          </div>
        </Block>

        <Block index="05" title="Radio cards">
          <RadioGroup legend="Payment method">
            <RadioCard
              name="kit-method"
              value="upi"
              checked={method === 'upi'}
              onChange={setMethod}
              title="UPI"
              description="Any UPI app or ID."
            >
              <Field label="UPI ID" placeholder="name@bank" />
            </RadioCard>
            <RadioCard
              name="kit-method"
              value="card"
              checked={method === 'card'}
              onChange={setMethod}
              title="Card"
              description="Visa, Mastercard, RuPay."
              trailing={<Icon name="lock" size={18} />}
            />
            <RadioCard
              name="kit-method"
              value="cod"
              checked={method === 'cod'}
              onChange={setMethod}
              title="Cash on delivery"
              description={`Not offered above ${formatINR(5000)}.`}
              disabled
            />
          </RadioGroup>
        </Block>
      </div>

      <div className="grid gap-x-12 md:grid-cols-[1.2fr_1fr]">
        <Block index="06" title="Stepper and chips">
          <div className="flex flex-wrap items-center gap-6">
            <Stepper value={qty} onChange={setQty} label="Quantity" />
            <Stepper value={10} onChange={setQty} label="Quantity at maximum" />
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {sizes.map((label) => (
              <Chip key={label} selected={size === label} onClick={() => setSize(label)}>
                {label}
              </Chip>
            ))}
            <Chip selected={false} outOfStock>
              XXL
            </Chip>
            <Chip selected={false}>Hardware</Chip>
            <Chip selected>Provisions</Chip>
          </div>
        </Block>

        <Block index="07" title="Price">
          <div className="flex flex-col gap-5">
            <Price size="lg" price={12499} mrp={18400} />
            <Price price={1299} mrp={1899} />
            <Price size="sm" price={849} mrp={999} />
            <Price price={2400} mrp={2400} />
          </div>
        </Block>
      </div>

      <div className="grid gap-x-12 md:grid-cols-[1fr_1.5fr]">
        <Block index="08" title="Plate">
          <div className="grid grid-cols-2 gap-4">
            <Plate src={plateFront} hoverSrc={plateBack} alt="Hull fragment" label="Lot 014" />
            <Plate src="/missing-plate.jpg" alt="Missing plate" label="Lot 015" />
          </div>
        </Block>

        <Block index="09" title="Manifest">
          <Manifest className="max-w-[460px]">
            <ManifestRow label="Catalogue value" value={formatINR(20299)} />
            <ManifestRow label="Lot discount" value={`−${formatINR(6501)}`} tone="saving" />
            <ManifestRow label="Coupon SALVAGE200" value={`−${formatINR(200)}`} tone="saving" />
            <ManifestRow label="Delivery" value="Free" tone="strong" />
            <ManifestTotal label="Payable" value={formatINR(13598)} />
          </Manifest>
        </Block>
      </div>

      <Block index="10" title="Loading">
        <div className="grid max-w-[640px] grid-cols-[120px_1fr] gap-4">
          <Skeleton className="aspect-4/5" />
          <div className="flex flex-col gap-3 pt-1">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-9 w-32" />
            <Spinner label="Loading lots" className="mt-2" />
          </div>
        </div>
      </Block>

      <Block index="11" title="Layers">
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="ghost" onClick={() => setSheetOpen(true)}>
            Open sheet
          </Button>
          <Button
            ref={popoverTrigger}
            variant="ghost"
            aria-haspopup="dialog"
            aria-expanded={popoverOpen}
            onClick={() => setPopoverOpen((open) => !open)}
          >
            Size: {size}
            <Icon name="chevron-down" size={14} />
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              toast({
                message: 'Heat shield tile removed from the hold.',
                action: { label: 'Undo', onAction: () => setQty(1) },
              })
            }
          >
            Show toast
          </Button>
          <Button variant="ghost" onClick={() => toast({ message: 'Code copied.' })}>
            Plain toast
          </Button>
          <span className="label-mono">{wide ? 'Viewport: wide' : 'Viewport: narrow'}</span>
        </div>
      </Block>

      <Block index="12" title="Empty state and rules">
        <EmptyState
          title="The hold is empty."
          body="Nothing has been claimed yet. Lots are sold as found."
          action={<ButtonLink to="/">Browse lots</ButtonLink>}
        />
        <Rule />
        <p className="py-3 text-[14px] text-ink-2">Ink rule above, soft rule below.</p>
        <Rule soft />
      </Block>

      <Block index="13" title="Order parts">
        {lines.length === 0 ? (
          <p className="text-[14px] text-ink-2">Add a lot to the bag to see the order parts.</p>
        ) : (
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-[1.3fr_1fr]">
            <div>
              <ul className="flex flex-col gap-4">
                {lines.map(({ line, product, variant }, index) => (
                  <li key={product.id + line.variantId} className="flex items-start gap-4">
                    <LineThumb src={product.images[0]} size={index === 0 ? 'md' : 'sm'} />
                    <div>
                      <p className="label-mono text-ink-2">{product.lot}</p>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-[14px] text-ink-2">
                        {variant.label}, {line.qty} in the hold
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <FreeDeliveryMeter className="mt-8 max-w-[420px]" />
            </div>
            <div className="flex flex-col gap-10">
              <section>
                <SectionLabel index="A" as="h3" className="mb-5">
                  <span id="kit-manifest">Manifest, live bag</span>
                </SectionLabel>
                <PriceManifest headingId="kit-manifest" />
              </section>
              <section className="max-w-[300px]">
                <SectionLabel index="B" as="h3" className="mb-5">
                  Compact, placed order
                </SectionLabel>
                <PriceManifest
                  compact
                  snapshot={{
                    totals,
                    couponCode: coupon && totals.couponDiscount > 0 ? coupon.code : null,
                  }}
                />
              </section>
            </div>
          </div>
        )}
      </Block>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Change size">
        <div className="flex flex-wrap gap-2">
          {sizes.map((label) => (
            <Chip key={label} selected={size === label} onClick={() => setSize(label)}>
              {label}
            </Chip>
          ))}
        </div>
        <Button className="mt-6 w-full" onClick={() => setSheetOpen(false)}>
          Confirm size
        </Button>
      </Sheet>

      <Popover
        open={popoverOpen}
        onClose={() => setPopoverOpen(false)}
        anchorRef={popoverTrigger}
        label="Choose size"
        className="p-3"
      >
        <div className="flex gap-2">
          {sizes.map((label) => (
            <Chip
              key={label}
              selected={size === label}
              onClick={() => {
                setSize(label)
                setPopoverOpen(false)
              }}
            >
              {label}
            </Chip>
          ))}
        </div>
      </Popover>
    </div>
  )
}
