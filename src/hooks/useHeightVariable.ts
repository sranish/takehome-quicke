import { useEffect, useRef } from 'react'

export function useHeightVariable<T extends HTMLElement>(variable: `--${string}`) {
  const element = useRef<T>(null)

  useEffect(() => {
    const measured = element.current
    if (!measured) return
    const root = document.documentElement
    const observer = new ResizeObserver(() => {
      root.style.setProperty(variable, `${measured.offsetHeight}px`)
    })
    observer.observe(measured)
    return () => {
      observer.disconnect()
      root.style.removeProperty(variable)
    }
  }, [variable])

  return element
}
