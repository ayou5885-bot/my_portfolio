# Security policy

This document describes what the site actually does. Every claim here is
covered by a test or by a command in `SECURITY_AUDIT_VERIFICATION.md`.

## What this project is

AYO Web Studio's portfolio is a static React 19 + TypeScript site built by Vite.
Pages are plain HTML, CSS and JS. One serverless function, `api/contact.ts`,
handles the contact form. There is no database, no login, no upload and no admin
panel.

Data path: browser form → `POST /api/contact` on the same origin → Turnstile
check → Web3Forms → the owner's inbox.

## Reporting a problem

Email **ayou5885@gmail.com** with the page, the steps to reproduce and the
impact you expect. Please do not open a public issue for a security problem.
Expect an answer within 24 hours and a fix or a written plan within 7 days.

Scope: this repository, the built site, the `api/contact` function and the
hosting config. Out of scope: Cloudflare, Web3Forms, Vercel and the demo
projects linked from the work section.

Do not run load tests, heavy scanners or anything that writes to third-party
services.

## Environment variables

| Name | Where | Purpose |
| --- | --- | --- |
| `VITE_TURNSTILE_SITE_KEY` | build, browser | Cloudflare Turnstile site key. Public by design. |
| `SITE_URL` | build and server | Public origin. Used for CORS, `security.txt` and the canonical URL. |
| `TURNSTILE_SECRET` | server only | Verifies Turnstile tokens with `siteverify`. Never sent to the browser. |
| `WEB3FORMS_KEY` | server only | Web3Forms access key. Never sent to the browser. |

`npm run build` stops with a clear message if the site key or `SITE_URL` is
missing. It also stops, in production (`VERCEL=1` or `REQUIRE_PROD_ENV=1`), if
the server secrets are missing, if `SITE_URL` is not HTTPS or if it still looks
like a placeholder. The build also fails if `dist` would contain an `.env` file,
a source map or an unresolved `{{...}}` placeholder.

## Contact endpoint (`POST /api/contact`)

| Control | Behaviour |
| --- | --- |
| Method | Only `POST`. Anything else returns `405` with `Allow: POST`. |
| Content type | Requires `application/json`. Anything else returns `415`. |
| Origin | Requires `Origin` to equal `SITE_URL` exactly. No header or a different origin returns `403`. `Access-Control-Allow-Origin` is sent only to that origin. |
| Body size | Above 16 KB returns `413`. |
| Fields | Allowlist: `name`, `email`, `business`, `message`, `turnstileToken`, `company`, `botcheck`. Any other key returns `400`. |
| Honeypot | A filled `company` or `botcheck` gets a fake `200` and is never forwarded. |
| Validation | Server-side length limits, email pattern, control and bidi stripping. Client checks repeat the same rules. |
| Turnstile | Token verified with `siteverify` and the secret, with `remoteip`. Network failure or a 5xx from Cloudflare returns `503`. A rejected or replayed token returns `403`. |
| Rate limit | 5 requests per IP per 10 minutes. The IP is `x-real-ip` (set by the host), never a client-supplied `x-forwarded-for` first. Over the limit returns `429` with `Retry-After`. |
| Errors | Short codes only (`invalid`, `origin`, `rate`, `captcha`, `unavailable`, `delivery`). No stack trace, no upstream text. |
| Delivery | Web3Forms with the server key, 10-second timeout. Failure returns `502`. |

**Known limit.** The rate limiter is in memory, one bucket per function
instance. A cold start or a second instance resets it, so it is a speed bump
against bursts, not a hard quota. For a hard limit, add a shared store
(Upstash Redis or Vercel KV) keyed by IP and keep the same interface.

## Other measures

| Area | Measure |
| --- | --- |
| Transport | HTTPS only; HSTS one year with `includeSubDomains` |
| CSP | `default-src 'self'`, `script-src 'self' https://challenges.cloudflare.com`, `style-src 'self'`, `font-src 'self'`, `connect-src 'self' https://challenges.cloudflare.com`, `frame-src https://challenges.cloudflare.com`, `object-src 'none'`, `frame-ancestors 'self'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`. No `unsafe-inline`, no `unsafe-eval`, no wildcard. |
| Headers | CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`. Set in `vercel.json` and `public/_headers`. |
| Fonts | Self-hosted woff2 subsets in `public/fonts`, served from `'self'`. No request leaves the site for a font. |
| Injection | React escapes all text. No `dangerouslySetInnerHTML`, `innerHTML`, `eval` or `new Function`. |
| Storage | `localStorage['ayo.portfolio.lang']` (allowlisted to `ar`/`fr`/`en`) and `sessionStorage['ayo.form.sentAt']`. |
| Public files | `favicon.svg`, `robots.txt`, `_headers`, `.well-known/security.txt`, `SECURITY.md`, demo screenshots, fonts. |
| Quality gates | ESLint with `eslint-plugin-security`, 60 Vitest tests, typecheck, build, `npm audit --audit-level=high`, and a Chromium CSP check. `npm run check` runs the first four. |
| Supply chain | Lockfile committed, `npm ci` in CI, Dependabot weekly for npm and monthly for Actions, Actions pinned to commit SHAs, gitleaks on every push with a detector self-test. |
| Source maps | Off in production. |

## Key rotation

1. **Turnstile**: create a new widget in the Cloudflare dashboard, put the new
   site key in `VITE_TURNSTILE_SITE_KEY` and the new secret in
   `TURNSTILE_SECRET`, redeploy, send one test message, then delete the old
   widget.
2. **Web3Forms**: create a new access key in the dashboard, set
   `WEB3FORMS_KEY`, redeploy, send one test message, then disable the old key.
3. Never put either secret in a `VITE_` variable. Anything with that prefix
   ships to the browser.

## Accepted risks

1. **Client-side cooldown** — a visitor can clear `sessionStorage` and skip the
   30-second wait. The server rate limit is the real control.
2. **In-memory rate limiter** — see the limit above.
3. **Public site key** — the Turnstile site key is public by design. Its secret
   is server-side.
4. **Third-party form delivery** — Web3Forms receives the message content. It is
   a deliberate choice to avoid running a mail server.

## Maintenance

- Run `npm run check` before every deploy.
- Review Dependabot pull requests weekly and merge after CI passes.
- Re-run `npm run verify:csp` after any CSP or font change.
- Renew `Expires` in `public/.well-known/security.txt` before 2027-06-30.
- After a hosting change, re-check the headers with `curl -sI` and
  <https://securityheaders.com>.
