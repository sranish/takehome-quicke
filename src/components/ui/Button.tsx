import type { ComponentProps, MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from './cx'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'ink' | 'ghost' | 'link'
type Size = 'md' | 'lg'

type Look = {
  variant?: Variant
  size?: Size
}

const shell = 'group inline-flex select-none transition-transform duration-70 ease-out'

const face = 'flex w-full items-center justify-center gap-2.5 transition-colors duration-120'

const faces: Record<Variant, string> = {
  primary: 'chamfer-br display bg-kapton text-ink group-hover:bg-kapton-pressed',
  ink: 'display bg-ink text-ground group-hover:bg-ink-2',
  ghost: 'label-mono border border-line text-ink group-hover:bg-well',
  link: 'font-medium text-ink underline decoration-1 underline-offset-4 group-hover:decoration-2',
}

const disabledFaces: Record<Variant, string> = {
  primary: 'chamfer-br display bg-well text-ink-3',
  ink: 'display bg-well text-ink-3',
  ghost: 'label-mono border border-line-soft bg-well text-ink-3',
  link: 'font-medium text-ink-3',
}

const sizes: Record<Variant, Record<Size, string>> = {
  primary: { md: 'h-11 px-5 text-[20px]', lg: 'h-14 px-7 text-[28px]' },
  ink: { md: 'h-11 px-5 text-[20px]', lg: 'h-14 px-7 text-[28px]' },
  ghost: { md: 'h-11 px-4', lg: 'h-14 px-6' },
  link: { md: 'min-h-11', lg: 'min-h-11 text-[17px]' },
}

type ButtonProps = ComponentProps<'button'> & Look & { loading?: boolean }

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (loading) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={handleClick}
      className={cx(
        shell,
        disabled && 'cursor-not-allowed',
        loading && 'cursor-progress',
        !disabled && !loading && 'active:scale-97',
        className,
      )}
    >
      <span
        className={cx(
          face,
          disabled ? disabledFaces[variant] : faces[variant],
          sizes[variant][size],
        )}
      >
        {loading && <Spinner />}
        {children}
      </span>
    </button>
  )
}

type ButtonLinkProps = Look & {
  to: string
  className?: string
  children: ReactNode
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  to,
  className,
  children,
}: ButtonLinkProps) {
  return (
    <Link to={to} className={cx(shell, 'active:scale-97', className)}>
      <span className={cx(face, faces[variant], sizes[variant][size])}>{children}</span>
    </Link>
  )
}
