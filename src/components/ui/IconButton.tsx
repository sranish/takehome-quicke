import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { cx } from './cx'
import { Icon, type IconName } from './Icon'

const shell =
  'relative grid size-11 shrink-0 place-items-center text-ink transition-[background-color,transform] duration-120 ease-out hover:bg-well active:scale-97'

function CountBubble({ count }: { count: number }) {
  return (
    <span
      aria-hidden="true"
      className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center bg-kapton px-0.5 font-mono text-[10px] leading-none font-semibold tabular-nums text-ink outline outline-1 outline-ink"
    >
      {count > 99 ? '99' : count}
    </span>
  )
}

type IconButtonProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  icon: IconName
  'aria-label': string
  count?: number
}

export function IconButton({
  icon,
  count = 0,
  type = 'button',
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button {...rest} type={type} className={cx(shell, className)}>
      <Icon name={icon} />
      {count > 0 && <CountBubble count={count} />}
    </button>
  )
}

type IconLinkProps = {
  to: string
  icon: IconName
  'aria-label': string
  count?: number
  className?: string
}

export function IconLink({ to, icon, count = 0, className, ...rest }: IconLinkProps) {
  return (
    <Link {...rest} to={to} className={cx(shell, className)}>
      <Icon name={icon} />
      {count > 0 && <CountBubble count={count} />}
    </Link>
  )
}
