import { useLocation } from 'react-router'
import PageTitle from '@/components/layout/PageTitle'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFoundScreen() {
  const { pathname } = useLocation()

  return (
    <div className="mx-auto max-w-content px-4 pb-16 sm:px-6">
      <PageTitle
        index="404"
        label="Off the manifest"
        title="No such lot"
        meta={<span className="block max-w-[32ch] truncate">{pathname}</span>}
      />
      <p className="mt-6 max-w-[44ch] text-ink-2">
        Nothing in the yard is filed at this address. It was never catalogued, or it burned up on
        the way down.
      </p>
      <ButtonLink to="/" className="mt-8">
        Back to the catalogue
      </ButtonLink>
    </div>
  )
}
