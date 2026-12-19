import { useEffect, useId, useRef, type PointerEvent, type ReactNode } from 'react'
import { IconButton } from './IconButton'

type SheetProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

type Drag = {
  startY: number
  lastY: number
  lastTime: number
  velocity: number
}

const DISMISS_DISTANCE = 120
const DISMISS_VELOCITY = 0.5
const FLICK_WINDOW = 80
const FRICTION = 0.55

function rubberband(overshoot: number, height: number): number {
  return (overshoot * height * FRICTION) / (height + FRICTION * Math.abs(overshoot))
}

export function Sheet({ open, onClose, title, children }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const drag = useRef<Drag | null>(null)
  const trigger = useRef<Element | null>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      trigger.current = document.activeElement
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const closeOnBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close()
    }

    dialog.addEventListener('click', closeOnBackdrop)
    return () => dialog.removeEventListener('click', closeOnBackdrop)
  }, [])

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    const dialog = dialogRef.current
    if (!dialog) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
    }
    dialog.style.transition = 'none'
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const dialog = dialogRef.current
    const current = drag.current
    if (!dialog || !current) return

    const elapsed = event.timeStamp - current.lastTime
    if (elapsed > 0) current.velocity = (event.clientY - current.lastY) / elapsed
    current.lastY = event.clientY
    current.lastTime = event.timeStamp

    const distance = event.clientY - current.startY
    const offset = distance > 0 ? distance : rubberband(distance, dialog.offsetHeight)
    dialog.style.transform = `translateY(${offset}px)`
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    const dialog = dialogRef.current
    const current = drag.current
    if (!dialog || !current) return

    const distance = event.clientY - current.startY
    const flicked = event.timeStamp - current.lastTime < FLICK_WINDOW
    const velocity = flicked ? current.velocity : 0
    drag.current = null
    dialog.style.transition = ''
    dialog.style.transform = ''
    if (distance > DISMISS_DISTANCE || velocity > DISMISS_VELOCITY) dialog.close()
  }

  function handleClose() {
    if (trigger.current instanceof HTMLElement) trigger.current.focus()
    onClose()
  }

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId} onClose={handleClose} className="sheet">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="grid h-9 shrink-0 cursor-grab touch-none place-items-center active:cursor-grabbing md:hidden"
      >
        <span aria-hidden="true" className="h-1 w-12 bg-ink" />
      </div>
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line pb-2 pl-4 pr-1.5 sm:pl-6 md:pt-3">
        <h2 id={titleId} className="display text-[30px]">
          {title}
        </h2>
        <IconButton icon="close" aria-label="Close" onClick={() => dialogRef.current?.close()} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">{children}</div>
    </dialog>
  )
}
