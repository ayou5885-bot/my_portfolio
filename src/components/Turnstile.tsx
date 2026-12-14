import { useEffect, useRef, useState } from 'react'
import { loadTurnstile, type TurnstileApi } from '../lib/turnstile'

type Props = {
  siteKey: string
  lang: string
  label: string
  onToken: (token: string | null) => void
  resetSignal: number
}

/**
 * Cloudflare Turnstile widget. Loads the script lazily, re-renders when the
 * site language changes, and clears the token on expiry, error or a reset.
 */
export function Turnstile({ siteKey, lang, label, onToken, resetSignal }: Props) {
  const holder = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    let api: TurnstileApi | null = null

    loadTurnstile()
      .then((loaded) => {
        if (cancelled || !holder.current) return
        api = loaded
        widget.current = loaded.render(holder.current, {
          sitekey: siteKey,
          theme: 'dark',
          language: lang,
          size: 'flexible',
          callback: (token: string) => onToken(token),
          'expired-callback': () => onToken(null),
          'timeout-callback': () => onToken(null),
          'error-callback': () => {
            onToken(null)
            setFailed(true)
          },
        })
        setFailed(false)
      })
      .catch(() => {
        if (cancelled) return
        setFailed(true)
      })

    return () => {
      cancelled = true
      onToken(null)
      if (api && widget.current) {
        try {
          api.remove(widget.current)
        } catch {
          /* already gone */
        }
        widget.current = null
      }
    }
  }, [siteKey, lang])

  useEffect(() => {
    if (resetSignal === 0 || !widget.current || !window.turnstile) return
    try {
      window.turnstile.reset(widget.current)
    } catch {
      /* widget gone */
    }
    onToken(null)
  }, [resetSignal])

  return (
    <div className="turnstile-field">
      <div ref={holder} className="turnstile-slot" aria-label={label} role="group" />
      <p className="turnstile-note" aria-live="polite">
        {label}
      </p>
      {failed && <p className="status-error turnstile-note">{label}</p>}
    </div>
  )
}
