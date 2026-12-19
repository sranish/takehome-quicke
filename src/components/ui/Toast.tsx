import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { cx } from './cx'

type ToastAction = {
  label: string
  onAction: () => void
}

type ToastInput = {
  message: string
  action?: ToastAction
}

type ToastState = ToastInput & {
  id: number
  open: boolean
}

const DURATION = 5000
const ACTION_DURATION = 10000

const useToast = create<{ current: ToastState | null }>(() => ({ current: null }))

export function toast(input: ToastInput) {
  useToast.setState((state) => ({
    current: { ...input, id: (state.current?.id ?? 0) + 1, open: true },
  }))
}

function dismiss() {
  useToast.setState((state) => ({
    current: state.current && { ...state.current, open: false },
  }))
}

export function Toaster() {
  const current = useToast((state) => state.current)

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--footer-h)+var(--toast-offset,0px)+14px)] z-50 flex justify-center pl-3 pr-[18px]"
    >
      {current && <ToastCard key={current.id} toast={current} />}
    </div>
  )
}

function ToastCard({ toast }: { toast: ToastState }) {
  const [held, setHeld] = useState(false)
  const [tabHidden, setTabHidden] = useState(document.hidden)
  const hasAction = toast.action !== undefined

  useEffect(() => {
    const update = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    if (!toast.open || held || tabHidden) return
    const timer = window.setTimeout(dismiss, hasAction ? ACTION_DURATION : DURATION)
    return () => window.clearTimeout(timer)
  }, [toast.open, hasAction, held, tabHidden])

  function runAction() {
    toast.action?.onAction()
    dismiss()
  }

  return (
    <div
      inert={!toast.open}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className={cx(
        'print-shadow flex max-w-[480px] items-stretch bg-ink text-ground transition-[opacity,translate] duration-400 ease-out starting:translate-y-full starting:opacity-0',
        toast.open ? 'pointer-events-auto' : 'translate-y-full opacity-0',
      )}
    >
      <p className="min-w-0 self-center px-4 py-3 text-[14px] leading-snug break-words">
        {toast.message}
      </p>
      {toast.action && (
        <button
          type="button"
          onClick={runAction}
          className="label-mono min-h-11 shrink-0 bg-kapton px-4 font-semibold text-ink transition-colors duration-120 hover:bg-kapton-pressed"
        >
          {toast.action.label}
        </button>
      )}
    </div>
  )
}
