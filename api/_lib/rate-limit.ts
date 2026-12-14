/** In-memory sliding-window limiter. One bucket per instance; see SECURITY.md. */
export type RateLimiter = (key: string, now: number) => { allowed: boolean; retryAfter: number }

export function createRateLimiter(options: { windowMs: number; max: number }): RateLimiter {
  const { windowMs, max } = options
  const hits = new Map<string, number[]>()
  let lastSweep = Date.now()

  function sweep(now: number) {
    if (now - lastSweep < windowMs) return
    lastSweep = now
    for (const [key, times] of hits) {
      const fresh = times.filter((t) => now - t < windowMs)
      if (fresh.length === 0) hits.delete(key)
      else hits.set(key, fresh)
    }
  }

  return (key, now) => {
    sweep(now)
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
    if (recent.length >= max) {
      const retryAfter = Math.ceil((recent[0] + windowMs - now) / 1000)
      hits.set(key, recent)
      return { allowed: false, retryAfter }
    }
    recent.push(now)
    hits.set(key, recent)
    return { allowed: true, retryAfter: 0 }
  }
}
