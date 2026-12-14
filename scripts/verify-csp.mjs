#!/usr/bin/env node
/**
 * Serves dist/ with the real header set and loads it in Chromium.
 * Fails on any CSP violation, page error, failed request or missing font.
 * Usage: npm run build && npm run verify:csp
 */
import { createServer } from 'node:http'
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { chromium } from '@playwright/test'

const ROOT = 'dist'
const PORT = Number(process.env.CSP_PORT ?? 4319)

if (!existsSync(join(ROOT, 'index.html'))) {
  console.error('dist/index.html is missing: run npm run build first')
  process.exit(1)
}

const headers = Object.fromEntries(
  readFileSync('public/_headers', 'utf8')
    .split('\n')
    .slice(1)
    .filter((line) => line.includes(':'))
    .map((line) => {
      const index = line.indexOf(':')
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()]
    }),
)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
}

const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)
  const file = normalize(join(ROOT, pathname === '/' ? 'index.html' : pathname))
  if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain', 'Content-Security-Policy': headers['Content-Security-Policy'] })
    res.end('not found')
    return
  }
  res.writeHead(200, {
    ...headers,
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
  })
  createReadStream(file).pipe(res)
})

await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve))

const violations = []
const pageErrors = []
const failed = []
const googleRequests = []
let browser

try {
  // CHROMIUM_PATH lets a machine without Playwright's system libraries use a
  // self-contained build. On a normal machine the bundled browser is used.
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--disable-software-rasterizer', '--no-zygote'],
  })
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })

  page.on('console', (message) => {
    const text = message.text()
    if (/content security policy|violates the following|refused to/i.test(text)) {
      violations.push(text)
    }
  })
  page.on('pageerror', (error) => pageErrors.push(String(error)))
  page.on('requestfailed', (request) => failed.push(`${request.url()} ${request.failure()?.errorText ?? ''}`))
  page.on('request', (request) => {
    if (/fonts\.(googleapis|gstatic)\.com/.test(request.url())) googleRequests.push(request.url())
  })

  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load' })
  await page.waitForSelector('#contact form', { timeout: 15000 })
  // The widget needs a round trip to Cloudflare before it sets the token.
  await page
    .waitForFunction(() => document.querySelector('input[name="turnstileToken"]')?.value.length > 0, null, {
      timeout: 15000,
    })
    .catch(() => {})
  await page.waitForTimeout(500)

  const status = await page.evaluate(async () => {
    await document.fonts.ready
    const h1 = document.querySelector('h1')
    return {
      title: document.title,
      sections: document.querySelectorAll('section').length,
      fonts: [...document.fonts].filter((f) => f.status === 'loaded').length,
      fontFamily: h1 ? getComputedStyle(h1).fontFamily : '',
      form: !!document.querySelector('#contact form'),
      turnstileSlot: !!document.querySelector('.turnstile-slot'),
      turnstileToken:
        document.querySelector('input[name="turnstileToken"]')?.value.length ?? 0,
      bodyWidth: document.body.getBoundingClientRect().width,
    }
  })

  await page.screenshot({ path: 'preview/after-csp.png', fullPage: true }).catch(() => {})

  const problems = []
  if (violations.length) problems.push(`${violations.length} CSP violation(s)`)
  if (pageErrors.length) problems.push(`${pageErrors.length} page error(s)`)
  if (failed.length) problems.push(`${failed.length} failed request(s)`)
  if (googleRequests.length) problems.push(`${googleRequests.length} request(s) to Google Fonts`)
  if (status.fonts < 1) problems.push('no web font loaded')
  if (!status.form) problems.push('contact form missing')
  if (status.turnstileToken < 1) problems.push('Turnstile produced no token (script blocked or site key rejected)')
  if (!/Bricolage/.test(status.fontFamily)) problems.push('heading font is not the vendored one')

  console.log(
    JSON.stringify(
      { status, violations, pageErrors, failed, googleRequests, problems },
      null,
      2,
    ),
  )

  if (problems.length) {
    console.error('\nCSP check failed:', problems.join('; '))
    process.exitCode = 1
  } else {
    console.log('\nCSP check passed: no violations, no errors, fonts served from self.')
  }
} finally {
  await browser?.close()
  server.close()
}
