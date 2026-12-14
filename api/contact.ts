/** Vercel serverless function: POST /api/contact. */
import { handleContact, type ApiResult, type HttpRequest } from './_lib/contact-core'
import { createRateLimiter } from './_lib/rate-limit'

/** 5 messages per IP per 10 minutes. Change here, not in the core. */
const limiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 5 })

type VercelRequest = {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: unknown
  socket?: { remoteAddress?: string }
}

type VercelResponse = {
  status: (code: number) => VercelResponse
  setHeader: (name: string, value: string) => void
  json: (body: unknown) => void
  end: () => void
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const request: HttpRequest = {
    method: req.method,
    headers: req.headers ?? {},
    body: req.body,
    ip: req.socket?.remoteAddress,
  }

  let result: ApiResult
  try {
    result = await handleContact(request, {
      env: process.env,
      fetchImpl: fetch,
      now: Date.now(),
      rateLimit: limiter,
    })
  } catch {
    result = {
      status: 500,
      body: { ok: false, error: 'unavailable' },
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    }
  }

  for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value)
  res.status(result.status)
  res.json(result.body)
  res.end()
}
