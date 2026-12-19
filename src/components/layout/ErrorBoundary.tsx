import { Component, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import PageTitle from './PageTitle'

type ErrorBoundaryProps = { children: ReactNode }
type ErrorBoundaryState = { failed: boolean }

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <div role="alert" className="mx-auto max-w-content px-4 pb-16 sm:px-6">
        <PageTitle index="500" label="Malfunction" title="Lost signal" />
        <p className="mt-6 max-w-[44ch] text-ink-2">
          This screen hit a fault and stopped drawing. Reload to bring it back. The bag is still
          saved on this device.
        </p>
        <Button className="mt-8" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </div>
    )
  }
}
