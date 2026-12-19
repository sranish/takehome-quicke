import { useLocation } from 'react-router'
import NotFound from '@/components/layout/NotFound'

export default function NotFoundScreen() {
  const { pathname } = useLocation()

  return (
    <NotFound
      title="No such lot"
      body="Nothing in the yard is filed at this address. It was never catalogued, or it burned up on the way down."
      meta={pathname}
    />
  )
}
