/** Loads the Turnstile API once and renders the widget with the site language. */

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string
  reset: (widgetId?: string) => void
  remove: (widgetId?: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
    __turnstileLoader?: Promise<TurnstileApi>
  }
}

const SCRIPT_ID = 'cf-turnstile-script'
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const LOAD_TIMEOUT_MS = 15_000

export function loadTurnstile(): Promise<TurnstileApi> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'))
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (window.__turnstileLoader) return window.__turnstileLoader

  window.__turnstileLoader = new Promise<TurnstileApi>((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    const timer = window.setTimeout(() => reject(new Error('turnstile timeout')), LOAD_TIMEOUT_MS)

    const done = () => {
      window.clearTimeout(timer)
      if (window.turnstile) resolve(window.turnstile)
      else reject(new Error('turnstile unavailable'))
    }

    if (existing) {
      existing.addEventListener('load', done, { once: true })
      existing.addEventListener('error', () => reject(new Error('turnstile blocked')), { once: true })
      if (window.turnstile) done()
      return
    }

    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.src = SCRIPT_SRC
    script.async = true
    script.defer = true
    script.addEventListener('load', done, { once: true })
    script.addEventListener(
      'error',
      () => {
        window.clearTimeout(timer)
        reject(new Error('turnstile blocked'))
      },
      { once: true },
    )
    document.head.appendChild(script)
  }).catch((error: unknown) => {
    window.__turnstileLoader = undefined
    throw error
  })

  return window.__turnstileLoader
}

export type { TurnstileApi }
