/**
 * Browser-side helpers for the form. These are a convenience for the visitor;
 * the serverless endpoint repeats every check and is the real gate.
 */
import { LIMITS, readFields as readRules, readToken, type ContactFields } from './contact-rules'

export type { ContactFields }

export const MAX_MESSAGE = LIMITS.message.max

/** Reads the four visible fields from a FormData object. */
export function readFields(data: FormData): ContactFields | null {
  return readRules({
    name: data.get('name'),
    email: data.get('email'),
    business: data.get('business'),
    message: data.get('message'),
  })
}

export function readTurnstileToken(data: FormData): string | null {
  return readToken(data.get('turnstileToken'))
}

/** One message per cooldown window, per browser session. */
const COOLDOWN_MS = 30_000
const STORE_KEY = 'ayo.form.sentAt'

export function cooldownLeft(now = Date.now()): number {
  try {
    const last = Number(window.sessionStorage.getItem(STORE_KEY) ?? 0)
    if (Number.isFinite(last) && now - last < COOLDOWN_MS) {
      return Math.ceil((COOLDOWN_MS - (now - last)) / 1000)
    }
  } catch {
    /* storage blocked: no cooldown */
  }
  return 0
}

/** Records a successful send. A failed send does not start the cooldown. */
export function markSent(now = Date.now()): void {
  try {
    window.sessionStorage.setItem(STORE_KEY, String(now))
  } catch {
    /* storage blocked: no cooldown */
  }
}
