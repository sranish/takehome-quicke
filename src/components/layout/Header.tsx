import { Link, useLocation } from 'react-router'
import { Icon } from '@/components/ui/Icon'
import { IconButton, IconLink } from '@/components/ui/IconButton'
import { toast } from '@/components/ui/Toast'
import { VisuallyHidden } from '@/components/ui/VisuallyHidden'
import { selectCount, useBag } from '@/store/bag'
import { useWishlist } from '@/store/wishlist'

function isCheckoutRoute(pathname: string) {
  return pathname === '/checkout' || pathname.startsWith('/order/')
}

function bagLabel(count: number) {
  if (count === 0) return 'Bag, empty'
  return count === 1 ? 'Bag, 1 item' : `Bag, ${count} items`
}

function savedLabel(count: number) {
  if (count === 0) return 'Saved lots, none'
  return count === 1 ? 'Saved lots, 1' : `Saved lots, ${count}`
}

function announceSaved(count: number) {
  if (count === 0) {
    toast({ message: 'Nothing saved yet. Use the heart on a lot to keep it.' })
  } else {
    const lots = count === 1 ? '1 lot' : `${count} lots`
    toast({ message: `${lots} saved. Each one carries a filled heart in the catalogue.` })
  }
}

function Wordmark() {
  return (
    <Link
      to="/"
      aria-label="Kessler, Orbital Salvage Co. Home"
      className="flex min-h-11 items-center"
    >
      <span className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
        <span className="display slant text-[30px] font-black sm:text-[34px]">Kessler</span>
        <span className="font-mono text-[8px] leading-none tracking-[0.08em] uppercase sm:text-[11px]">
          Orbital Salvage Co.
        </span>
      </span>
    </Link>
  )
}

function StoreActions() {
  const bagCount = useBag(selectCount)
  const savedCount = useWishlist((state) => state.ids.length)

  return (
    <div className="flex items-center gap-1">
      <IconButton
        icon="heart"
        aria-label={savedLabel(savedCount)}
        count={savedCount}
        onClick={() => announceSaved(savedCount)}
      />
      <IconLink to="/bag" icon="bag" aria-label={bagLabel(bagCount)} count={bagCount} />
      <span aria-live="polite">
        <VisuallyHidden>{bagLabel(bagCount)}</VisuallyHidden>
      </span>
    </div>
  )
}

export default function Header() {
  const { pathname } = useLocation()
  const calm = isCheckoutRoute(pathname)

  return (
    <header className="sticky top-0 z-30 flex h-(--header-h) flex-col bg-ground">
      <div className="mx-auto flex w-full max-w-content flex-1 items-center justify-between gap-4 px-4 sm:px-6">
        <Wordmark />
        {calm ? (
          <p className="label-mono flex items-center gap-2">
            <Icon name="lock" size={16} />
            Secure checkout
          </p>
        ) : (
          <>
            <p className="label-mono hidden md:block">
              Re-entry to doorstep in <span className="bg-kapton px-1 py-0.5">60 min</span>
            </p>
            <StoreActions />
          </>
        )}
      </div>
      {calm ? (
        <div className="h-px shrink-0 bg-line" />
      ) : (
        <div aria-hidden="true" className="hazard shrink-0" />
      )}
    </header>
  )
}
