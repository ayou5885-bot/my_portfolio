#!/usr/bin/env node
/**
 * Build gate. A production build without a Turnstile site key, a site URL or
 * the server secrets must stop here, not ship a form that cannot send.
 *
 * Local builds may use a localhost SITE_URL. When VERCEL=1 or
 * REQUIRE_PROD_ENV=1, every production rule applies.
 */
const env = process.env
const production = env.VERCEL === '1' || env.REQUIRE_PROD_ENV === '1'
const errors = []

const siteUrl = (env.SITE_URL ?? '').trim()
const siteKey = (env.VITE_TURNSTILE_SITE_KEY ?? '').trim()

if (!siteKey) {
  errors.push('VITE_TURNSTILE_SITE_KEY is missing (Cloudflare Turnstile site key)')
} else if (!/^(0x|1x|2x|3x)[A-Za-z0-9_-]{10,}$/.test(siteKey)) {
  errors.push('VITE_TURNSTILE_SITE_KEY does not look like a Turnstile site key')
}

if (!siteUrl) {
  errors.push('SITE_URL is missing (for example https://your-domain.tld)')
} else {
  let url = null
  try {
    url = new URL(siteUrl)
  } catch {
    errors.push('SITE_URL is not a valid absolute URL')
  }
  if (url) {
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      errors.push('SITE_URL must use http or https')
    }
    if (siteUrl.replace(/\/+$/, '') !== url.origin) {
      errors.push('SITE_URL must be only the origin, for example https://your-domain.tld')
    }
    if (production) {
      const host = url.hostname.toLowerCase()
      const placeholder =
        host === 'localhost' ||
        host.endsWith('.local') ||
        host.endsWith('.test') ||
        host.includes('example.') ||
        host.includes('replace-me') ||
        host.includes('your-domain') ||
        host.includes('changeme')
      if (url.protocol !== 'https:') errors.push('SITE_URL must use https in production')
      if (placeholder) errors.push(`SITE_URL still looks like a placeholder: ${host}`)
    }
  }
}

if (production) {
  if (!(env.TURNSTILE_SECRET ?? '').trim()) errors.push('TURNSTILE_SECRET is missing (server only)')
  if (!(env.WEB3FORMS_KEY ?? '').trim()) errors.push('WEB3FORMS_KEY is missing (server only)')
}

if (errors.length > 0) {
  console.error('\nBuild stopped: the environment is incomplete.\n')
  for (const error of errors) console.error(`  - ${error}`)
  console.error('\nSee .env.example and POST_DEPLOY_CHECKLIST.md.\n')
  process.exit(1)
}

console.log(`Environment OK${production ? ' (production)' : ''}: ${siteUrl}`)
