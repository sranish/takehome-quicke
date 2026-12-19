import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cx } from './cx'
import { VisuallyHidden } from './VisuallyHidden'

type PlateProps = {
  src: string
  alt: string
  hoverSrc?: string
  label?: ReactNode
  ratio?: string
  eager?: boolean
  reveal?: boolean
  className?: string
}

export function Plate({
  src,
  alt,
  hoverSrc,
  label,
  ratio = '4 / 5',
  eager = false,
  reveal = true,
  className,
}: PlateProps) {
  const image = useRef<HTMLImageElement>(null)
  const [status, setStatus] = useState<'loading' | 'loaded' | 'cached' | 'failed'>('loading')
  const shown = status === 'loaded' || status === 'cached'

  useLayoutEffect(() => {
    if (image.current?.complete && image.current.naturalWidth > 0) setStatus('cached')
  }, [])

  return (
    <div
      className={cx('plate chamfer-tr group/plate relative overflow-hidden', className)}
      style={{ aspectRatio: ratio }}
    >
      {status === 'failed' ? (
        <span className="label-mono absolute inset-0 grid place-items-center text-ink-2">
          <span aria-hidden="true">Plate missing</span>
          {alt && <VisuallyHidden>{alt}</VisuallyHidden>}
        </span>
      ) : (
        <img
          ref={image}
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          onLoad={() => setStatus((current) => (current === 'cached' ? current : 'loaded'))}
          onError={() => setStatus('failed')}
          className={cx(
            'absolute inset-0 transition-opacity duration-240 ease-out',
            hoverSrc &&
              'pointer-fine:group-hover/plate:opacity-0 pointer-fine:in-focus-visible:opacity-0',
          )}
        />
      )}
      {hoverSrc && shown && (
        <img
          src={hoverSrc}
          alt=""
          loading="lazy"
          className="absolute inset-0 opacity-0 transition-opacity duration-240 ease-out pointer-fine:group-hover/plate:opacity-100 pointer-fine:in-focus-visible:opacity-100"
        />
      )}
      {(status === 'loading' || (status === 'loaded' && reveal)) && (
        <span
          aria-hidden="true"
          className={cx(
            'plate-cover absolute inset-0 bg-well',
            status === 'loading' ? 'skeleton' : 'plate-cover-open',
          )}
        />
      )}
      {label && (
        <span className="label-mono absolute left-0 top-0 bg-ground py-1.5 pr-2.5 font-medium">
          {label}
        </span>
      )}
    </div>
  )
}
