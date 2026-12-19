import { useEffect, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { toast } from '@/components/ui/Toast'

const FEEDBACK_MS = 2000

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), FEEDBACK_MS)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      toast({ message: `Could not copy ${code}. Type it in the code field.` })
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy code ${code}`}
        className="label-mono flex h-11 w-full items-center justify-center gap-2 border border-current transition-[background-color,transform] duration-120 ease-out hover:bg-current/10 active:scale-97"
      >
        <Icon name={copied ? 'check' : 'copy'} size={16} />
        {copied ? 'Copied' : 'Copy'}
      </button>
      <span aria-live="polite" className="sr-only">
        {copied ? `${code} copied` : ''}
      </span>
    </>
  )
}
