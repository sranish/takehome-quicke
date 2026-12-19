import { ButtonLink } from '@/components/ui/Button'
import PageTitle from './PageTitle'

type NotFoundProps = {
  title: string
  body: string
  meta: string
}

export default function NotFound({ title, body, meta }: NotFoundProps) {
  return (
    <div className="mx-auto max-w-content px-4 pb-16 sm:px-6">
      <PageTitle
        index="404"
        label="Off the manifest"
        title={title}
        meta={<span className="block max-w-[32ch] truncate">{meta}</span>}
      />
      <p className="mt-6 max-w-[44ch] text-ink-2">{body}</p>
      <ButtonLink to="/" className="mt-8">
        Back to the catalogue
      </ButtonLink>
    </div>
  )
}
