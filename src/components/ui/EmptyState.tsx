import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  body: string
  action?: ReactNode
  as?: 'h1' | 'h2'
}

export function EmptyState({ title, body, action, as: Heading = 'h2' }: EmptyStateProps) {
  return (
    <div className="border-t border-line pt-6 pb-10">
      <Heading className="display max-w-[14ch] text-[clamp(44px,9vw,96px)] font-black">
        {title}
      </Heading>
      <p className="mt-4 max-w-[44ch] text-ink-2">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
