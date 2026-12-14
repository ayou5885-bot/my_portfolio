/* eslint-disable no-control-regex -- stripping control characters is the point here */
/**
 * Field rules shared by the browser form and the serverless endpoint.
 * Pure functions only: no DOM, no storage, so both runtimes can import them.
 */

export type ContactFields = {
  name: string
  email: string
  business: string
  message: string
}

export const LIMITS = {
  name: { min: 2, max: 80 },
  email: { min: 6, max: 120 },
  business: { max: 60 },
  message: { min: 10, max: 4000 },
  token: { min: 20, max: 4096 },
  body: { max: 16 * 1024 },
} as const

/** Every key the endpoint accepts. Anything else is rejected. */
export const FORM_FIELDS = [
  'name',
  'email',
  'business',
  'message',
  'turnstileToken',
  'company',
  'botcheck',
] as const

const CONTROLS = /[\u0000-\u001f\u007f\u2028\u2029]/g
const BIDI = /[\u202a-\u202e\u2066-\u2069\ufeff]/g
const WHITESPACE = /\s+/g

/**
 * Single-line field: control characters and line breaks become spaces (so a
 * value cannot add a mail header), bidi overrides are dropped (so a name
 * cannot reverse the subject line), then the value is trimmed and capped.
 */
export function oneLine(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value
    .replace(CONTROLS, ' ')
    .replace(BIDI, '')
    .replace(WHITESPACE, ' ')
    .trim()
    .slice(0, max)
}

/**
 * Email: whitespace, controls and bidi marks are removed (an address cannot
 * contain them), then a bounded pattern is applied. The value is capped before
 * the pattern runs, so the check cannot be made expensive.
 */
export function normaliseEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const clean = value
    .replace(/[\s\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .toLowerCase()
  if (clean.length < LIMITS.email.min || clean.length > LIMITS.email.max) return null
  // ASCII only: an internationalised domain must be sent as punycode, so a
  // Cyrillic or Greek lookalike domain cannot slip through as a different name.
  if (!/^[\x20-\x7e]+$/.test(clean)) return null
  if (!/^[^@<>()[\]\\,;:"\s]{1,64}@[^@<>()[\]\\,;:"\s]{1,63}\.[a-z]{2,24}$/.test(clean)) return null
  return clean
}

/**
 * Message body: newlines are kept (it is free text) but normalised, and C0
 * controls other than tab and newline are dropped. Capped, never rejected for
 * length: the first 4,000 characters are sent.
 */
export function normaliseMessage(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const clean = value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, LIMITS.message.max)
  if (clean.length < LIMITS.message.min) return null
  return clean
}

/** Reads and validates the four content fields. Returns null if any is bad. */
export function readFields(input: Record<string, unknown>): ContactFields | null {
  const name = oneLine(input.name, LIMITS.name.max)
  const email = normaliseEmail(input.email)
  const business = oneLine(input.business, LIMITS.business.max)
  const message = normaliseMessage(input.message)
  if (name.length < LIMITS.name.min || !email || !message) return null
  return { name, email, business, message }
}

/** Turnstile token: one non-empty bounded string, no control characters. */
export function readToken(value: unknown): string | null {
  if (typeof value !== 'string') return null
  if (/[\u0000-\u001f\u007f]/.test(value)) return null
  if (value.length < LIMITS.token.min || value.length > LIMITS.token.max) return null
  return value
}
