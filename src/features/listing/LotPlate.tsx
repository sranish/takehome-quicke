import { useRef, useState, type PointerEvent } from 'react'
import { cx } from '@/components/ui/cx'
import { IconButton } from '@/components/ui/IconButton'
import { Plate } from '@/components/ui/Plate'
import type { Product } from '@/domain/types'
import { useWishlist } from '@/store/wishlist'

type LotPlateProps = {
  product: Product
  ratio?: string
  eager?: boolean
  dimmed?: boolean
  className?: string
}

const SWIPE_DISTANCE = 40

export function LotPlate({ product, ratio, eager, dimmed = false, className }: LotPlateProps) {
  const [index, setIndex] = useState(0)
  const swipeStartX = useRef<number | null>(null)
  const images = product.images
  const hasMore = images.length > 1
  const nextIndex = (index + 1) % images.length

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (hasMore && event.pointerType === 'touch') swipeStartX.current = event.clientX
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const startX = swipeStartX.current
    swipeStartX.current = null
    if (startX === null) return
    const distance = event.clientX - startX
    if (Math.abs(distance) < SWIPE_DISTANCE) return
    const step = distance < 0 ? 1 : images.length - 1
    setIndex((index + step) % images.length)
  }

  function handlePointerCancel() {
    swipeStartX.current = null
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={cx('relative flex touch-pan-y flex-col', className)}
    >
      <Plate
        src={images[index]}
        hoverSrc={hasMore ? images[nextIndex] : undefined}
        alt={product.name}
        label={product.lot}
        ratio={ratio}
        eager={eager}
        className={cx('grow', dimmed && 'opacity-55')}
      />
      {hasMore && (
        <button
          type="button"
          onClick={() => setIndex(nextIndex)}
          aria-label={`Show plate ${nextIndex + 1} of ${images.length}, ${product.lot}`}
          className="label-mono absolute bottom-0 left-0 grid size-11 place-items-end justify-items-start"
        >
          <span className="bg-ground py-1.5 pr-2 font-medium">
            {index + 1}/{images.length}
          </span>
        </button>
      )}
      <SaveButton product={product} />
    </div>
  )
}

function SaveButton({ product }: { product: Product }) {
  const saved = useWishlist((state) => state.ids.includes(product.id))
  const toggle = useWishlist((state) => state.toggle)

  return (
    <span className={cx('absolute bottom-0 right-0', saved ? 'bg-kapton' : 'bg-ground')}>
      <IconButton
        icon={saved ? 'heart-filled' : 'heart'}
        aria-label={`Save ${product.lot}`}
        aria-pressed={saved}
        onClick={() => toggle(product.id)}
      />
    </span>
  )
}
