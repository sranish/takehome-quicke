import { Outlet } from 'react-router'
import Footer from './Footer'

export default function AppShell() {
  return (
    <>
      <main className="pb-(--footer-h)">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
