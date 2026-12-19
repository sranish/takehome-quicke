import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Toaster } from '@/components/ui/Toast'
import { useRouteFocus } from '@/hooks/useRouteFocus'
import ErrorBoundary from './ErrorBoundary'
import Footer from './Footer'
import Header from './Header'

function pageTitle(pathname: string) {
  if (pathname === '/') return 'Kessler · Orbital Salvage Co.'
  if (pathname === '/bag') return 'Bag · Kessler'
  if (pathname === '/bag/coupons') return 'Coupons · Kessler'
  if (pathname === '/checkout') return 'Checkout · Kessler'
  if (pathname.startsWith('/order/')) return 'Order · Kessler'
  return 'Not found · Kessler'
}

export default function AppShell() {
  const { pathname } = useLocation()
  useRouteFocus()

  useEffect(() => {
    document.title = pageTitle(pathname)
  }, [pathname])

  return (
    <>
      <a
        href="#main"
        className="label-mono sr-only font-medium focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-kapton focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="pb-(--footer-h)">
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
      <Toaster />
    </>
  )
}
