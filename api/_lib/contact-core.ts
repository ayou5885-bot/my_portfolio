/**
 * Logic for POST /api/contact. Pure and dependency-injected so the tests can
 * run every branch without a network, a clock or a platform.
 */
import { LIMITS, FORM_FIELDS, readFields, readToken } from '../../src/lib/contact-rules'

export type HttpRequest = {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body: unknown
  ip?: string
}

export type ApiResult = {
  status: number
  body: Record<string, unknown>
  headers: Record<string, string>
}

export type RateLimitResult = { allowed: boolean; retryAfter: number }

export type Deps = {
  env: Record<string, string | undefined>
  fetchImpl: typeof fetch
  now: number
  rateLimit: (key: string, now: number) => RateLimitResult
}

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const WEB3FORMS = 'https://api.web3forms.com/submit'
const VERIFY_TIMEOUT_MS = 5_000
const FORWARD_TIMEOUT_MS = 10_000

function header(req: Pick<HttpRequest, 'headers'>, name: string): string {
  const value = req.headers[name] ?? req.headers[name.toLowerCase()]
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

function baseHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    Vary: 'Origin',
  }
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin
  }
  return headers
}

function fail(status: number, error: string, origin: string | null, extra: Record<string, string> = {}): ApiResult {
  return { status, body: { ok: false, error }, headers: { ...baseHeaders(origin), ...extra } }
}

/** The only origin allowed to call the endpoint. */
function siteOrigin(env: Record<string, string | undefined>): string | null {
  const raw = (env.SITE_URL ?? '').trim()
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' && url.hostname !== 'localhost') return null
    return url.origin
  } catch {
    return null
  }
}

/**
 * Client IP for the rate limiter. Vercel sets x-real-ip itself; a spoofed
 * x-forwarded-for must not change the bucket, so it is only a fallback.
 */
export function clientIp(req: Pick<HttpRequest, 'headers' | 'ip'>): string {
  const real = header(req, 'x-real-ip').trim()
  if (real) return real
  if (req.ip) return req.ip
  const forwarded = header(req, 'x-forwarded-for').split(',')[0]?.trim()
  return forwarded || 'unknown'
}

async function verifyTurnstile(
  token: string,
  ip: string,
  secret: string,
  fetchImpl: typeof fetch,
): Promise<'ok' | 'rejected' | 'unavailable'> {
  try {
    const response = await fetchImpl(SITEVERIFY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }).toString(),
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    })
    if (!response.ok) return 'unavailable'
    const data = (await response.json()) as { success?: boolean }
    return data.success === true ? 'ok' : 'rejected'
  } catch {
    return 'unavailable'
  }
}

async function forward(
  fields: { name: string; email: string; business: string; message: string },
  key: string,
  fetchImpl: typeof fetch,
): Promise<boolean> {
  try {
    const response = await fetchImpl(WEB3FORMS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: key,
        subject: `AYO Web Studio — ${fields.business || 'Enquiry'} — ${fields.name}`,
        from_name: 'AYO Web Studio',
        replyto: fields.email,
        name: fields.name,
        email: fields.email,
        business_type: fields.business,
        message: fields.message,
        botcheck: false,
      }),
      signal: AbortSignal.timeout(FORWARD_TIMEOUT_MS),
    })
    if (!response.ok) return false
    const data = (await response.json().catch(() => null)) as { success?: boolean } | null
    return data?.success === true
  } catch {
    return false
  }
}

function bodySize(body: unknown): number {
  if (typeof body === 'string') return Buffer.byteLength(body, 'utf8')
  try {
    return Buffer.byteLength(JSON.stringify(body) ?? '', 'utf8')
  } catch {
    return Number.POSITIVE_INFINITY
  }
}

function parseBody(body: unknown): Record<string, unknown> | null {
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body) as unknown
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null
    } catch {
      return null
    }
  }
  if (body && typeof body === 'object' && !Array.isArray(body)) return body as Record<string, unknown>
  return null
}

export async function handleContact(req: HttpRequest, deps: Deps): Promise<ApiResult> {
  const origin = header(req, 'origin')
  const allowedOrigin = siteOrigin(deps.env)

  if (req.method !== 'POST') {
    return fail(405, 'method', null, { Allow: 'POST' })
  }

  if (!allowedOrigin) {
    return fail(503, 'unavailable', null)
  }

  // Strict CORS: the browser must send exactly the site origin. No header, no call.
  if (origin !== allowedOrigin) {
    return fail(403, 'origin', null)
  }

  const contentType = header(req, 'content-type').toLowerCase()
  if (!contentType.startsWith('application/json')) {
    return fail(415, 'content_type', allowedOrigin)
  }

  if (bodySize(req.body) > LIMITS.body.max) {
    return fail(413, 'too_large', allowedOrigin)
  }

  const body = parseBody(req.body)
  if (!body) return fail(400, 'invalid', allowedOrigin)

  const keys = Object.keys(body)
  if (keys.length > FORM_FIELDS.length || keys.some((key) => !(FORM_FIELDS as readonly string[]).includes(key))) {
    return fail(400, 'invalid', allowedOrigin)
  }

  // Honeypot: answer like a success, forward nothing.
  if (String(body.company ?? '').length > 0 || String(body.botcheck ?? '').length > 0) {
    return { status: 200, body: { ok: true }, headers: baseHeaders(allowedOrigin) }
  }

  const fields = readFields(body)
  const token = readToken(body.turnstileToken)
  if (!fields || !token) return fail(400, 'invalid', allowedOrigin)

  const ip = clientIp(req)
  const limit = deps.rateLimit(ip, deps.now)
  if (!limit.allowed) {
    return fail(429, 'rate', allowedOrigin, { 'Retry-After': String(Math.max(1, limit.retryAfter)) })
  }

  const secret = (deps.env.TURNSTILE_SECRET ?? '').trim()
  if (!secret) return fail(503, 'unavailable', allowedOrigin)

  const verdict = await verifyTurnstile(token, ip, secret, deps.fetchImpl)
  if (verdict === 'unavailable') return fail(503, 'unavailable', allowedOrigin)
  if (verdict === 'rejected') return fail(403, 'captcha', allowedOrigin)

  const key = (deps.env.WEB3FORMS_KEY ?? '').trim()
  if (!key) return fail(503, 'unavailable', allowedOrigin)

  if (!(await forward(fields, key, deps.fetchImpl))) {
    return fail(502, 'delivery', allowedOrigin)
  }

  return { status: 200, body: { ok: true }, headers: baseHeaders(allowedOrigin) }
}
