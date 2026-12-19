import { Plate } from '@/components/ui/Plate'
import { cx } from '@/components/ui/cx'

type LineThumbProps = {
  src: string
  alt?: string
  size?: 'sm' | 'md'
  className?: string
}

const sizes = {
  sm: 'w-14 [--chamfer:6px]',
  md: 'w-22 [--chamfer:8px]',
}

export function LineThumb({ src, alt = '', size = 'sm', className }: LineThumbProps) {
  return (
    <Plate
      src={src}
      alt={alt}
      eager
      reveal={false}
      className={cx('shrink-0', sizes[size], className)}
    />
  )
}
