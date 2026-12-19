import {
  useEffect,
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { cx } from './cx'

type PopoverProps = {
  open: boolean
  onClose: () => void
  anchorRef: RefObject<HTMLElement | null>
  label: string
  children: ReactNode
  className?: string
}

const GAP = 8
const MARGIN = 8
const TAB_STOPS =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

export function Popover({ open, ...panel }: PopoverProps) {
  if (!open) return null
  return createPortal(<PopoverPanel {...panel} />, document.body)
}

function PopoverPanel({
  onClose,
  anchorRef,
  label,
  children,
  className,
}: Omit<PopoverProps, 'open'>) {
  const panelRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const panel = panelRef.current
    const anchor = anchorRef.current
    if (!panel || !anchor) return

    const footerHeight = parseFloat(getComputedStyle(panel).getPropertyValue('--footer-h'))

    function place(panel: HTMLDivElement, anchor: HTMLElement) {
      const trigger = anchor.getBoundingClientRect()
      const width = panel.offsetWidth
      const height = panel.offsetHeight
      const below = trigger.bottom + GAP
      const fitsBelow = below + height <= window.innerHeight - footerHeight - MARGIN
      const top = fitsBelow ? below : Math.max(MARGIN, trigger.top - GAP - height)
      const maxLeft = window.innerWidth - width - MARGIN
      const left = Math.max(MARGIN, Math.min(trigger.left, maxLeft))
      const originX = trigger.left + trigger.width / 2 - left

      panel.style.top = `${top}px`
      panel.style.left = `${left}px`
      panel.style.transformOrigin = `${originX}px ${fitsBelow ? 'top' : 'bottom'}`
    }

    const reposition = () => place(panel, anchor)

    reposition()
    if (!panel.contains(document.activeElement)) panel.focus({ preventScroll: true })

    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
      if (panel.contains(document.activeElement)) anchor.focus({ preventScroll: true })
    }
  }, [anchorRef])

  useEffect(() => {
    function isInside(target: EventTarget | null): boolean {
      if (!(target instanceof Node)) return false
      return Boolean(panelRef.current?.contains(target) || anchorRef.current?.contains(target))
    }

    function handlePointerDown(event: PointerEvent) {
      if (!isInside(event.target)) onClose()
    }

    function keepTabInside(event: KeyboardEvent, panel: HTMLDivElement) {
      const stops = [...panel.querySelectorAll<HTMLElement>(TAB_STOPS)]
      const first = stops.at(0)
      const last = stops.at(-1)
      const active = document.activeElement
      if (!first || !last) {
        event.preventDefault()
      } else if (event.shiftKey && (active === first || active === panel)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      const panel = panelRef.current
      if (event.key === 'Escape') {
        onClose()
        anchorRef.current?.focus({ preventScroll: true })
      } else if (event.key === 'Tab' && panel?.contains(document.activeElement)) {
        keepTabInside(event, panel)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [anchorRef, onClose])

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget
    if (!next) return
    if (event.currentTarget.contains(next) || anchorRef.current?.contains(next)) return
    onClose()
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      onBlur={handleBlur}
      className={cx(
        'print-shadow fixed z-50 max-w-[calc(100vw-22px)] bg-panel outline-none transition-[opacity,scale] duration-180 ease-out starting:scale-96 starting:opacity-0',
        className,
      )}
    >
      {children}
    </div>
  )
}
