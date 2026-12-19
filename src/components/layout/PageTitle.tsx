import type { ReactNode } from 'react'

type PageTitleProps = {
  index: string
  label: string
  title: string
  meta?: ReactNode
  calm?: boolean
}

export default function PageTitle({ index, label, title, meta, calm = false }: PageTitleProps) {
  return (
    <div
      className={
        calm ? 'border-b border-line pt-8 pb-4' : 'border-b border-line pt-8 pb-4 md:pt-12'
      }
    >
      <p className="label-mono font-medium">
        {index} / {label}
      </p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        {calm ? (
          <h1 tabIndex={-1} className="display text-[clamp(40px,5vw,56px)]">
            {title}
          </h1>
        ) : (
          <h1 tabIndex={-1} className="display text-[clamp(52px,min(10vw,14vh),120px)] font-black">
            <span className="slant">{title}</span>
          </h1>
        )}
        {meta && <div className="label-mono min-w-0 pb-1 text-right md:pb-2">{meta}</div>}
      </div>
    </div>
  )
}
