import { Button } from './Button'
import { cx } from './cx'

type CatalogueErrorProps = {
  body: string
  onRetry: () => void
  className?: string
}

export function CatalogueError({ body, onRetry, className }: CatalogueErrorProps) {
  return (
    <div role="alert" className={cx('pt-6 pb-10', className)}>
      <h2 className="display text-[clamp(32px,6vw,56px)]">The catalogue did not load.</h2>
      <p className="mt-4 max-w-[44ch] text-ink-2">{body}</p>
      <Button className="mt-6" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
