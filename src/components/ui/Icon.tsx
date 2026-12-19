import type { ReactNode } from 'react'

export type IconName =
  | 'bag'
  | 'heart'
  | 'heart-filled'
  | 'search'
  | 'close'
  | 'plus'
  | 'minus'
  | 'check'
  | 'chevron-down'
  | 'chevron-right'
  | 'arrow-left'
  | 'arrow-right'
  | 'copy'
  | 'trash'
  | 'lock'
  | 'pin'
  | 'clock'

const heartOutline = 'M12 20 4 12V7l3-3h2l3 3 3-3h2l3 3v5z'

const shapes: Record<IconName, ReactNode> = {
  bag: <path d="M4 8h16v12H4zM9 8V4h6v4" />,
  heart: <path d={heartOutline} />,
  'heart-filled': <path d={heartOutline} fill="currentColor" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5 5" />
    </>
  ),
  close: <path d="m5 5 14 14M19 5 5 19" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="m4 12.5 5 5 11-11" />,
  'chevron-down': <path d="m5 9 7 7 7-7" />,
  'chevron-right': <path d="m9 5 7 7-7 7" />,
  'arrow-left': <path d="M20 12H4M10 6l-6 6 6 6" />,
  'arrow-right': <path d="M4 12h16M14 6l6 6-6 6" />,
  copy: <path d="M8 8h12v12H8zM16 8V4H4v12h4" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />,
  lock: <path d="M5 11h14v9H5zM8 11V7l2-3h4l2 3v4M12 14v3" />,
  pin: <path d="m12 21-6-8V7l3-3h6l3 3v6zM10.5 8h3v3h-3z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7v5h4" />
    </>
  ),
}

type IconProps = {
  name: IconName
  size?: number
  className?: string
}

export function Icon({ name, size = 20, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      {shapes[name]}
    </svg>
  )
}
