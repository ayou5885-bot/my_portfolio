import { describe, expect, it } from 'vitest'
import { clientIp, handleContact, type Deps, type HttpRequest } from '../api/_lib/contact-core'
import { createRateLimiter } from '../api/_lib/rate-limit'

const ORIGIN = 'https://ayo-web.test'
const SECRET = 'turnstile-secret-value'
const KEY = 'web3forms-server-key'
const TOKEN = 'token_' + 'a'.repeat(40)

type Call = { url: string; init?: RequestInit }

function makeFetch(options: {
  verify?: 'ok' | 'fail' | 'duplicate' | 'network' | 'http500'
  forward?: 'ok' | 'fail'
  calls: Call[]
}): typeof fetch {
  const seen = new Set<string>()
  const impl = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    options.calls.push({ url, init })
    if (url.includes('/siteverify')) {
      if (options.verify === 'network') throw new Error('offline')
      if (options.verify === 'http500') return new Response('error', { status: 500 })
      const token = new URLSearchParams(String(init?.body)).get('response') ?? ''
      if (seen.has(token)) return Response.json({ success: false, 'error-codes': ['timeout-or-duplicate'] })
      seen.add(token)
      if (options.verify === 'fail') return Response.json({ success: false, 'error-codes': ['invalid-input-response'] })
      return Response.json({ success: true })
    }
    if (url.includes('web3forms')) {
      if (options.forward === 'fail') return new Response('nope', { status: 500 })
      return Response.json({ success: true })
    }
    throw new Error(`unexpected url ${url}`)
  }
  return impl as unknown as typeof fetch
}

function makeDeps(over: Partial<Deps> & { calls: Call[] }): Deps {
  const { calls, ...rest } = over
  return {
    env: { SITE_URL: ORIGIN, TURNSTILE_SECRET: SECRET, WEB3FORMS_KEY: KEY },
    fetchImpl: makeFetch({ calls, verify: 'ok', forward: 'ok' }),
    now: 1_700_000_000_000,
    rateLimit: () => ({ allowed: true, retryAfter: 0 }),
    ...rest,
  }
}

function payload(over: Record<string, unknown> = {}) {
  return {
    name: 'Amina',
    email: 'amina@example.com',
    business: 'Shop or retail',
    message: 'I would like a shop site, please.',
    turnstileToken: TOKEN,
    ...over,
  }
}

function request(over: Partial<HttpRequest> = {}): HttpRequest {
  return {
    method: 'POST',
    headers: {
      origin: ORIGIN,
      'content-type': 'application/json',
      'x-real-ip': '203.0.113.7',
    },
    body: payload(),
    ...over,
  }
}

async function run(req: HttpRequest, deps: Deps) {
  return handleContact(req, deps)
}

describe('method, origin and content type', () => {
  it('rejects GET with 405 and Allow: POST', async () => {
    const calls: Call[] = []
    const result = await run(request({ method: 'GET' }), makeDeps({ calls }))
    expect(result.status).toBe(405)
    expect(result.headers.Allow).toBe('POST')
    expect(calls).toHaveLength(0)
  })

  it('rejects OPTIONS', async () => {
    const result = await run(request({ method: 'OPTIONS' }), makeDeps({ calls: [] }))
    expect(result.status).toBe(405)
  })

  it('rejects a missing Origin', async () => {
    const calls: Call[] = []
    const result = await run(
      request({ headers: { 'content-type': 'application/json', 'x-real-ip': '1.1.1.1' } }),
      makeDeps({ calls }),
    )
    expect(result.status).toBe(403)
    expect(result.headers['Access-Control-Allow-Origin']).toBeUndefined()
    expect(calls).toHaveLength(0)
  })

  it('rejects a foreign Origin', async () => {
    const calls: Call[] = []
    const result = await run(
      request({ headers: { origin: 'https://evil.test', 'content-type': 'application/json', 'x-real-ip': '1.1.1.1' } }),
      makeDeps({ calls }),
    )
    expect(result.status).toBe(403)
    expect(calls).toHaveLength(0)
  })

  it('answers with the site origin only on the allowed path', async () => {
    const result = await run(request(), makeDeps({ calls: [] }))
    expect(result.headers['Access-Control-Allow-Origin']).toBe(ORIGIN)
    expect(result.headers.Vary).toBe('Origin')
  })

  it('rejects a non-JSON content type', async () => {
    const result = await run(
      request({ headers: { origin: ORIGIN, 'content-type': 'text/plain', 'x-real-ip': '1.1.1.1' } }),
      makeDeps({ calls: [] }),
    )
    expect(result.status).toBe(415)
  })

  it('fails closed when SITE_URL is missing', async () => {
    const calls: Call[] = []
    const result = await run(request(), makeDeps({ calls, env: { TURNSTILE_SECRET: SECRET, WEB3FORMS_KEY: KEY } }))
    expect(result.status).toBe(503)
    expect(calls).toHaveLength(0)
  })
})

describe('input handling', () => {
  it('rejects malformed JSON', async () => {
    const result = await run(request({ body: '{not json' }), makeDeps({ calls: [] }))
    expect(result.status).toBe(400)
  })

  it('rejects a JSON array', async () => {
    const result = await run(request({ body: [payload()] }), makeDeps({ calls: [] }))
    expect(result.status).toBe(400)
  })

  it('rejects an oversized body', async () => {
    const result = await run(
      request({ body: JSON.stringify(payload({ message: 'A'.repeat(20_000) })) }),
      makeDeps({ calls: [] }),
    )
    expect(result.status).toBe(413)
  })

  it('rejects an unexpected field', async () => {
    const calls: Call[] = []
    const result = await run(request({ body: payload({ admin: true }) }), makeDeps({ calls }))
    expect(result.status).toBe(400)
    expect(calls).toHaveLength(0)
  })

  it('rejects a missing token', async () => {
    const result = await run(request({ body: payload({ turnstileToken: '' }) }), makeDeps({ calls: [] }))
    expect(result.status).toBe(400)
  })

  it('rejects invalid fields before calling Turnstile', async () => {
    const calls: Call[] = []
    const result = await run(request({ body: payload({ email: 'nope' }) }), makeDeps({ calls }))
    expect(result.status).toBe(400)
    expect(calls).toHaveLength(0)
  })

  it('drops a honeypot hit with a fake success and no network call', async () => {
    const calls: Call[] = []
    const result = await run(request({ body: payload({ company: 'Bot Co' }) }), makeDeps({ calls }))
    expect(result.status).toBe(200)
    expect(result.body).toEqual({ ok: true })
    expect(calls).toHaveLength(0)
  })

  it('also drops the legacy botcheck field', async () => {
    const calls: Call[] = []
    const result = await run(request({ body: payload({ botcheck: true }) }), makeDeps({ calls }))
    expect(result.status).toBe(200)
    expect(calls).toHaveLength(0)
  })
})

describe('Turnstile verification', () => {
  it('verifies the token with the secret and the client IP', async () => {
    const calls: Call[] = []
    const result = await run(request(), makeDeps({ calls }))
    expect(result.status).toBe(200)
    const verify = calls.find((c) => c.url.includes('/siteverify'))
    const sent = new URLSearchParams(String(verify?.init?.body))
    expect(sent.get('secret')).toBe(SECRET)
    expect(sent.get('response')).toBe(TOKEN)
    expect(sent.get('remoteip')).toBe('203.0.113.7')
  })

  it('rejects an invalid token with 403', async () => {
    const calls: Call[] = []
    const result = await run(request(), makeDeps({ calls, fetchImpl: makeFetch({ calls, verify: 'fail' }) }))
    expect(result.status).toBe(403)
    expect(calls.some((c) => c.url.includes('web3forms'))).toBe(false)
  })

  it('rejects a replayed token', async () => {
    const calls: Call[] = []
    const deps = makeDeps({ calls })
    const first = await run(request(), deps)
    const second = await run(request(), deps)
    expect(first.status).toBe(200)
    expect(second.status).toBe(403)
  })

  it('returns 503 when siteverify is down, and forwards nothing', async () => {
    const calls: Call[] = []
    const result = await run(request(), makeDeps({ calls, fetchImpl: makeFetch({ calls, verify: 'network' }) }))
    expect(result.status).toBe(503)
    expect(calls.some((c) => c.url.includes('web3forms'))).toBe(false)
  })

  it('returns 503 when siteverify answers 500', async () => {
    const calls: Call[] = []
    const result = await run(request(), makeDeps({ calls, fetchImpl: makeFetch({ calls, verify: 'http500' }) }))
    expect(result.status).toBe(503)
  })

  it('fails closed when the secret is missing', async () => {
    const calls: Call[] = []
    const result = await run(
      request(),
      makeDeps({ calls, env: { SITE_URL: ORIGIN, WEB3FORMS_KEY: KEY } }),
    )
    expect(result.status).toBe(503)
    expect(calls).toHaveLength(0)
  })
})

describe('delivery', () => {
  it('forwards a sanitised body with the server key', async () => {
    const calls: Call[] = []
    const body = payload({
      name: 'Ayo\u202Eevil\r\nBcc: x@y.z',
      message: 'Line one\r\nLine two is long enough.',
    })
    const result = await run(request({ body }), makeDeps({ calls }))
    expect(result.status).toBe(200)

    const forwarded = calls.find((c) => c.url.includes('web3forms'))
    const sent = JSON.parse(String(forwarded?.init?.body))
    expect(sent.access_key).toBe(KEY)
    expect(sent.name).toBe('Ayoevil Bcc: x@y.z')
    expect(sent.name).not.toMatch(/[\r\n\u202a-\u202e]/)
    expect(sent.subject).not.toMatch(/[\r\n]/)
    expect(sent.replyto).toBe('amina@example.com')
    expect(sent.message).toBe('Line one\nLine two is long enough.')
    expect(JSON.stringify(sent)).not.toContain(SECRET)
  })

  it('returns 502 when Web3Forms fails, without leaking its response', async () => {
    const calls: Call[] = []
    const result = await run(request(), makeDeps({ calls, fetchImpl: makeFetch({ calls, verify: 'ok', forward: 'fail' }) }))
    expect(result.status).toBe(502)
    expect(JSON.stringify(result.body)).not.toMatch(/nope|500/)
  })

  it('returns generic errors only', async () => {
    const result = await run(request({ body: payload({ email: 'x' }) }), makeDeps({ calls: [] }))
    expect(Object.keys(result.body).sort()).toEqual(['error', 'ok'])
    expect(String(result.body.error)).toMatch(/^[a-z_]+$/)
  })
})

describe('rate limiting', () => {
  it('blocks the sixth request in a window with Retry-After', async () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 5 })
    const calls: Call[] = []
    const deps = makeDeps({ calls, rateLimit: limiter })
    const statuses: number[] = []
    for (let i = 0; i < 6; i += 1) {
      statuses.push((await run(request({ body: payload({ turnstileToken: `t${i}_${'x'.repeat(30)}` }) }), deps)).status)
    }
    expect(statuses.slice(0, 5)).toEqual([200, 200, 200, 200, 200])
    expect(statuses[5]).toBe(429)
  })

  it('cannot be bypassed with a spoofed X-Forwarded-For', async () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 1 })
    const calls: Call[] = []
    const deps = makeDeps({ calls, rateLimit: limiter })
    const first = await run(
      request({ headers: { origin: ORIGIN, 'content-type': 'application/json', 'x-real-ip': '198.51.100.9', 'x-forwarded-for': '1.2.3.4' } }),
      deps,
    )
    const second = await run(
      request({ headers: { origin: ORIGIN, 'content-type': 'application/json', 'x-real-ip': '198.51.100.9', 'x-forwarded-for': '5.6.7.8' } }),
      deps,
    )
    expect(first.status).toBe(200)
    expect(second.status).toBe(429)
  })

  it('counts different real IPs separately', async () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 1 })
    const calls: Call[] = []
    const deps = makeDeps({ calls, rateLimit: limiter })
    const a = await run(
      request({
        body: payload({ turnstileToken: `ip1_${'x'.repeat(30)}` }),
        headers: { origin: ORIGIN, 'content-type': 'application/json', 'x-real-ip': '198.51.100.1' },
      }),
      deps,
    )
    const b = await run(
      request({
        body: payload({ turnstileToken: `ip2_${'x'.repeat(30)}` }),
        headers: { origin: ORIGIN, 'content-type': 'application/json', 'x-real-ip': '198.51.100.2' },
      }),
      deps,
    )
    expect([a.status, b.status]).toEqual([200, 200])
  })

  it('does not let prototype keys through the allowlist', async () => {
    const calls: Call[] = []
    const proto = JSON.parse('{"__proto__":{"polluted":true}}')
    const result = await run(request({ body: { ...payload(), ...proto } }), makeDeps({ calls }))
    expect(result.status).toBe(400)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
  })

  it('rejects object and array values inside a field', async () => {
    for (const bad of [{ a: 1 }, ['a'], null, true, 12]) {
      const result = await run(request({ body: payload({ name: bad }) }), makeDeps({ calls: [] }))
      expect(result.status, JSON.stringify(bad)).toBe(400)
    }
  })

  it('never throws on random bodies (fuzz)', async () => {
    let seed = 42
    const next = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return seed / 2147483648
    }
    const pick = <T,>(list: T[]): T => list[Math.floor(next() * list.length)]
    const values = [null, true, 0, -1, Infinity, '', 'a'.repeat(5000), '\u0000\u202e', {}, [], '<img src=x>', ['a', 'b']]
    const allowed = [400, 403, 413, 415, 429, 502, 503]
    for (let i = 0; i < 120; i += 1) {
      const body: Record<string, unknown> = {}
      for (const key of ['name', 'email', 'business', 'message', 'turnstileToken', 'company']) {
        if (next() > 0.4) body[key] = pick(values)
      }
      const result = await run(request({ body }), makeDeps({ calls: [] }))
      expect(result.status, JSON.stringify(body)).toBeGreaterThanOrEqual(200)
      if (result.status !== 200) expect(allowed, JSON.stringify(body)).toContain(result.status)
      expect(result.body).toHaveProperty('ok')
    }
  })

  it('prefers x-real-ip over a spoofed x-forwarded-for', () => {
    expect(
      clientIp({ headers: { 'x-real-ip': '10.0.0.1', 'x-forwarded-for': '9.9.9.9' } }),
    ).toBe('10.0.0.1')
    expect(clientIp({ headers: { 'x-forwarded-for': '9.9.9.9, 10.0.0.2' } })).toBe('9.9.9.9')
    expect(clientIp({ headers: {} })).toBe('unknown')
  })
})
