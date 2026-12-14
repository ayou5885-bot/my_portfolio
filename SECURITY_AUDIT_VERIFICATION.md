# Security audit and verification

**Target:** AYO Web Studio portfolio (`portfolio/`), static React 19 + Vite 8 site with one serverless function.
**Branch:** `security-hardening`.
**Date:** 12 December 2026.

---

# Round 2 verdict (current)

## Verdict

**PASS WITH RESERVATIONS — 93 / 100.**

The form risk is now closed by a real server-side layer: a Turnstile check with a
server-only secret, server-side validation, an origin allowlist, a method and
content-type check, a honeypot, per-IP rate limiting and generic errors. The site
no longer talks to Web3Forms from the browser, and the browser bundle contains no
server secret. Fonts are self-hosted and the CSP is strict (`script-src 'self'
https://challenges.cloudflare.com`, `style-src 'self'`, `font-src 'self'`, no
`unsafe-inline`, no `unsafe-eval`, no wildcard). A real Chromium run against the
production build with the real headers reports **zero CSP violations**.

Seven points are still missing, and every one of them needs something only the
owner can supply: a domain, real keys, and a live host. Nothing below is marked
as passed without evidence.

### Deductions from 100

| Points | Item | Why it is not closed |
| --- | --- | --- |
| −4 | Live host, TLS, HSTS and headers | No deployment exists. Headers are verified locally on the exact files that will be served, and in Chromium with the real `_headers` set, but not on a real origin. `securityheaders.com`, Mozilla Observatory and SSL Labs cannot run against a site that does not exist. |
| −2 | Real Turnstile and Web3Forms end-to-end | Verified with Cloudflare's official test keys and a mocked `siteverify`. A real token from a production widget and a real mail delivery need the owner's keys and inbox. |
| −1 | Rate limiter is per instance | The limiter is in memory. A cold start or a second serverless instance resets it. A shared store (Upstash/Vercel KV) would close this; it needs an account. |

A score of 100 would need all three closed and re-verified on the live site.

## Verification table (Round 2)

| # | Item | Verified | Evidence from this pass |
| --- | --- | --- | --- |
| 1 | Turnstile token verified server-side with a secret | **VERIFIED** | `POST /api/contact` sends `secret`, `response` and `remoteip` to `siteverify`; the secret comes from `TURNSTILE_SECRET` and is absent from `dist` (`grep TURNSTILE_SECRET dist/assets/*.js` → 0). Unit test asserts the exact request. |
| 2 | Missing token rejected | **VERIFIED** | Test: empty token → `400`; no call to Cloudflare, no forward. |
| 3 | Invalid token rejected | **VERIFIED** | Mock `siteverify` returns `success:false` → `403`, nothing forwarded. |
| 4 | Replayed token rejected | **VERIFIED** | Mock marks a token seen; the second use gets `timeout-or-duplicate` → `403`. Real replay protection is Cloudflare's, by token design. |
| 5 | Server-side field validation | **VERIFIED** | 60 tests: length caps, email pattern, CR/LF, bidi, null bytes, Arabic passthrough, non-string values, whitespace-only fields. |
| 6 | Unexpected fields rejected | **VERIFIED** | `admin:true` → `400`. `__proto__` key → `400`, and `{}.polluted` stays `undefined`. |
| 7 | Oversized body rejected | **VERIFIED** | 17 KB body → `413`; a 5,000-character message is capped at 4,000 before forwarding. |
| 8 | Honeypot rejected server-side | **VERIFIED** | Filled `company` or `botcheck` → fake `200`, zero network calls. |
| 9 | Rate limit per IP | **VERIFIED (per instance)** | 5 per 10 min: requests 1–5 → `200`, request 6 → `429` with `Retry-After`. |
| 10 | Rate limit cannot be bypassed with `X-Forwarded-For` | **VERIFIED** | Two requests, same `x-real-ip`, different `X-Forwarded-For`, limit 1 → second is `429`. `x-real-ip` wins over the forwarded header. |
| 11 | Strict CORS | **VERIFIED** | Missing `Origin` → `403`; `https://evil.test` → `403` and no `Access-Control-Allow-Origin`; the site origin gets the header plus `Vary: Origin`. |
| 12 | POST-only | **VERIFIED** | `GET` → `405` + `Allow: POST`; `OPTIONS` → `405`. |
| 13 | Content-type check | **VERIFIED** | `text/plain` → `415`. |
| 14 | Errors leak nothing | **VERIFIED** | Bodies are `{ok:false, error:"<code>"}` with codes such as `invalid`, `rate`, `origin`. No upstream text: a Web3Forms 500 body containing `nope` never reaches the response. |
| 15 | Server secrets stay out of the browser | **VERIFIED** | Build output has no `TURNSTILE_SECRET`, no `WEB3FORMS_KEY`, and no call to `api.web3forms.com`; the form posts to `/api/contact`. |
| 16 | Build fails without keys | **VERIFIED** | `npm run build` exits 1 with a named list when `SITE_URL` or the site key is missing; in production mode also without the two server secrets, and on a placeholder or non-HTTPS `SITE_URL`. 8 tests cover the gate, including `VERCEL=1` with localhost. |
| 17 | Silent `mailto:` fallback removed | **VERIFIED** | The form always posts to the endpoint. A direct email link is visible in the page and shown with the error message. No code path auto-opens a mail client. |
| 18 | Turnstile widget works in the browser | **VERIFIED with test keys** | Headless Chromium on the production build: the widget renders, the token arrives in the React state, the form posts it, and a mocked `200` shows the success message. |
| 19 | CSP strict and enforced | **VERIFIED (local, real browser)** | `npm run verify:csp`: Chromium, no proxy, real `_headers`: **0 CSP violations, 0 page errors, 0 failed requests**. `style-src 'self'` holds without `unsafe-inline`. |
| 20 | Fonts self-hosted | **VERIFIED** | 42 woff2 subsets (Latin, Latin-ext, Vietnamese, Cyrillic, Greek, Arabic) in `public/fonts`; 6 faces load; `grep -r fonts.googleapis dist` → none; CSS computed family is Bricolage Grotesque. Layout height changed only by the new widget (+234 px). |
| 21 | Lint | **VERIFIED** | ESLint 9 flat config, TypeScript rules plus `eslint-plugin-security`: 0 errors, 0 warnings. |
| 22 | Tests | **VERIFIED** | 60 Vitest tests in 3 files pass; includes a 120-case fuzz over random bodies. |
| 23 | `npm run check` | **VERIFIED** | lint → test → build → full-tree `npm audit`: exit 0. |
| 24 | Dependency audit | **VERIFIED** | 0 vulnerabilities. Vitest was upgraded 3.2.7 → 5.1.2 during this pass because `tinypool@1.1.1` had two critical prototype-pollution advisories. |
| 25 | Secret scanning | **VERIFIED** | gitleaks 8.30.1: working tree (project), full git history and the contents of the delivered zip → no leaks. Self-test: a fake `ghp_…` token is caught (exit 1). |
| 26 | CI least privilege and pinned actions | **VERIFIED (config)** | `permissions: contents: read`; `actions/checkout` and `actions/setup-node` pinned to commit SHAs; gitleaks pinned by version with a SHA-256 check. CI itself has not run yet (nothing pushed). |
| 27 | Lockfile and install scripts | **VERIFIED** | `package-lock.json` committed with integrity hashes; `npm ci` in CI. The only install script is `esbuild`'s (standard, required by Vite). |
| 28 | `security.txt` complete | **VERIFIED** | `Contact`, `Expires: 2027-06-30` (inside one year), `Preferred-Languages`, `Canonical`, `Policy`. The build writes the real origin and fails if `{{SITE_URL}}` survives. |
| 29 | `SECURITY.md` matches reality | **VERIFIED** | Every measure listed is implemented and tested; the per-instance rate limit and the client cooldown are listed as limits, not controls. |
| 30 | No regression in earlier fixes | **VERIFIED** | Bad email blocked with 0 network calls; bidi and CRLF stripped; cooldown; honeypot; no DOM XSS (`window.__xss` undefined, no injected `<img>`); `/robots.txt`, `/.well-known/security.txt`, `SECURITY.md` served. |

## Round 2 findings

### A-06 — `X-Real-IP` trust — **Low, CVSS 3.7**
`AV:N/AC:H/PR:N/UI:N/S:U/C:N/I:L/A:L`

**Where:** `api/_lib/contact-core.ts`, `clientIp()`.
**What:** the limiter trusts `x-real-ip` first, then the first `x-forwarded-for`
entry. Vercel sets `x-real-ip` itself, which is why a spoofed
`X-Forwarded-For` cannot move the bucket (tested). If the site is moved behind a
proxy that does not overwrite `x-real-ip`, a client could set it and get a fresh
bucket per request.
**Why not fixed here:** the header name depends on the host. On Vercel the
current order is correct.
**Action after deploy:** confirm with `curl` that `x-real-ip` is the caller's
address and not the value you sent. If you move hosts, change `clientIp()` to
the header that host controls and re-run the spoof test.

### A-07 — In-memory limiter — **Low, CVSS 0.0 (design)**
Already listed as a deduction. Fix: a shared store keyed by IP behind the same
`rateLimit(key, now)` interface.

### A-08 — gitleaks is scoped to `portfolio/`
The repository-wide working-tree scan flags two false positives in other
projects (`lumea/src/pages/Checkout.tsx` and `nahj/src/lib/inquiries.ts`, both
localStorage key names). CI scans `portfolio/` for the working tree and the full
history for commits. Narrowing the scan is deliberate and documented, not a
silent skip.

## Blocked on owner / post-deploy

| Item | Why blocked | Exact steps |
| --- | --- | --- |
| Real Turnstile keys | Need a Cloudflare account and a domain | Create the widget, set `VITE_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET`, deploy, send one test message (`POST_DEPLOY_CHECKLIST.md` §1–2, §5). |
| Real Web3Forms delivery | Server key must be set on the host | Set `WEB3FORMS_KEY`, redeploy, send one message, confirm it arrives and Reply-To works. |
| Domain and canonical URL | No domain yet | Set `SITE_URL=https://your-domain`, redeploy; `security.txt` then carries the real `Canonical` and `Policy`. |
| Live headers and HSTS | No deployment | `curl -sI`, then securityheaders.com (target A+), Observatory (A+), SSL Labs (A+). |
| CI run | Nothing pushed | Push the branch; both jobs must pass. |
| Rate limit under real traffic | Needs the live function | Send 6 requests from one address in 10 minutes; the 6th must be `429`. |

## What the previous report claimed, and what changed

Round 1 ended with SEC-02/R-02 accepted as "cannot be fixed in a static build".
That was true of a static build and is no longer true: the site now has one
serverless function, and the form risk is closed in code. The Round 1 verdict is
kept below as history.

---

# Round 1 verdict (history)

**PASS WITH RESERVATIONS — 86 / 100.** No exploitable defect in the code. Both
medium items were service-plan or decision items: form abuse through the public
access key (open) and headers that only existed on hosts reading `vercel.json` or
`_headers`. Two low findings were fixed in that pass (bidi spoofing in the mail
subject; CI auditing only production dependencies). Five informational items
remained.

## Round 1 verification table

| # | Claimed finding | Claimed status | Verified status | Evidence |
| --- | --- | --- | --- | --- |
| SEC-01 | Headers only for Vercel | Fixed | VERIFIED FIXED | Local server with the `_headers` set returned all seven headers. |
| SEC-02 | No CAPTCHA, no server-side limit | Accepted | NOT FIXED then | Form had no CAPTCHA; a direct POST skipped every guard. |
| SEC-03 | Validation only in HTML | Fixed | VERIFIED FIXED | Bad email blocked with 0 network requests; 80/4,000 caps held. |
| SEC-04 | No cooldown | Fixed (client) | VERIFIED FIXED, as scoped | Second send blocked; clearing `sessionStorage` allowed it. |
| SEC-05 | Public key usable from any origin | Accepted | VERIFIED | Key was in the bundle when set. |
| SEC-06 | CSP gaps, no COOP | Fixed | VERIFIED FIXED | Header on the wire, no `unsafe-eval`, no wildcard. |
| SEC-07 | No `robots.txt` / `security.txt` | Fixed | VERIFIED FIXED | Both served 200. |
| SEC-08 | Soft 404 | Accepted | VERIFIED | Page returned, never file content. |
| SEC-09 | Unused dependency | Fixed | VERIFIED FIXED | `npm ls` clean. |
| SEC-10 | Dev server on all interfaces | Accepted | VERIFIED | `host: true`, development only. |
| SEC-11 | No ignore file in the folder | Fixed | VERIFIED FIXED | `.env` untracked; history clean. |
| SEC-12 | Google Fonts without SRI | Mitigated | VERIFIED, now removed | Fonts are self-hosted in Round 2. |
| R-01 | CSP not observable via the preview proxy | Accepted | VERIFIED | Proxy returns `frame-ancestors *`. Round 2 bypassed the proxy with Chromium. |
| R-02 | Client-side controls are advisory | Open | CONFIRMED OPEN then | Reproduced; closed in Round 2. |
| R-03 | `security.txt` expires | Accepted | VERIFIED | Now has `Canonical` and `Policy`. |
| R-04 | Honeypot bypassable | Accepted | VERIFIED | Now also enforced server-side. |

## Round 1 new findings (both fixed)

- **A-01 BiDi spoofing** — `U+202E` reversed the sender name in the subject.
  Fixed in `oneLine()`; Arabic names unaffected. Tested.
- **A-02 CI audited only production dependencies** — fixed; CI now audits the
  full tree.

## Round 1 method note

The environment had no general-purpose subagent, so the audit was a
self-audit. The same applies to Round 2: no capable subagent was available, and
this document says so rather than claiming independence.
