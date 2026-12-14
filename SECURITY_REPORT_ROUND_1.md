# Security report — Round 1

**Target:** AYO Web Studio portfolio (`portfolio/`), a static React 19 + TypeScript site built by Vite 8.
**Scope:** this repository, the local dev server and a local production build served with the real headers. No third-party host and no live deployment was tested.
**Date:** 12 December 2026
**Branch:** `security-hardening`
**Tester:** authorised self-assessment by the project owner.

---

## 1. Executive summary

The site is a static bundle. There is no server, database, login, upload, admin panel or API of its own. That removes most classic OWASP categories: no SQL, no command injection, no IDOR, no broken access control on a backend, no session or cookie handling, no file upload, no SSRF surface.

The real risk is concentrated in two places:

1. **Host configuration.** All security headers live in `vercel.json`. Any other host (Netlify, Cloudflare Pages, GitHub Pages, a plain bucket) would serve the same site with no CSP, no HSTS and no frame protection.
2. **The contact form.** It is a client-only form that posts to Web3Forms. All input checks ran in HTML attributes, with no second check in JavaScript, no cooldown and no CAPTCHA.

Nothing critical or high was found. Two medium issues were found and are now fixed or tracked. No secret leaked: `.env` is ignored by git, absent from the build and absent from the zip. `npm audit` reports 0 vulnerabilities.

| Severity | Found | Fixed | Accepted | Open decision |
| --- | --- | --- | --- | --- |
| Critical | 0 | 0 | 0 | 0 |
| High | 0 | 0 | 0 | 0 |
| Medium | 2 | 1 | 0 | 1 |
| Low | 5 | 4 | 1 | 0 |
| Info | 5 | 3 | 2 | 0 |

---

## 2. Attack surface

| Item | Value |
| --- | --- |
| Framework | React 19.3, TypeScript 5.9, Vite 8.4 |
| Runtime | Static HTML + one module JS + one CSS file |
| Routes | One page, in-page anchors only (`#work`, `#services`, `#pricing`, `#process`, `#faq`, `#contact`) |
| Server code | None in this project |
| Data flow | Browser form → `POST https://api.web3forms.com/submit` (JSON) |
| Third-party origins | `api.web3forms.com`, `fonts.googleapis.com`, `fonts.gstatic.com`, `wa.me` (link only), four `*.vercel.app` demo links |
| Secrets | `VITE_WEB3FORMS_KEY` (public access key, build-time) |
| Cookies | None |
| Web storage | `localStorage['ayo.portfolio.lang']`, `sessionStorage['ayo.form.sentAt']` |
| Hosting config | `vercel.json` headers; added `public/_headers` for other hosts |
| Auth flows | None |

**Static review checks that came back clean**

- No `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, `setTimeout(string)`, `javascript:` URL or `srcdoc`.
- All external links use `rel="noopener noreferrer"` and `target="_blank"`.
- No user input is used as a DOM sink, a CSS value or a dynamic object key.
- No URL parameters, no redirect logic: no open-redirect surface.
- No authentication, no tokens, no cookies: no session fixation or CSRF token surface.
- No `postMessage` listener.
- Production build has no source maps and no `.env` file.

---

## 3. Findings

### SEC-01 — Security headers exist only for Vercel
**Severity:** Medium — CVSS 4.3 `AV:N/AC:L/PR:N/UI:R/S:U/C:L/I:L/A:N`
**Where:** `vercel.json` (only place with headers)
**Status:** Fixed

**Description.** `vercel.json` sets CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy`. A host that does not read `vercel.json` serves the same files with none of them.
**PoC (safe).** `curl -sI http://127.0.0.1:4175/` on a local static serve: no `Content-Security-Policy`, no `Strict-Transport-Security`, no `X-Frame-Options`. Only `Vary`, `Content-Type`, `Cache-Control`, `ETag`.
**Impact.** On any other host: clickjacking possible, no CSP as a second line of defence against an injection bug, no forced HTTPS after the first request.
**Fix.** Added `public/_headers` with the same set (Netlify, Cloudflare Pages), tightened the Vercel CSP (see SEC-06), and documented the check in `SECURITY.md`.
**Retest.** Local server sending the `public/_headers` set: all seven headers present on `/` (see §5).

### SEC-02 — Contact form has no CAPTCHA and no server-side rate limit
**Severity:** Medium — CVSS 5.3 `AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:L/A:L`
**Where:** `src/components/Contact.tsx`, Web3Forms endpoint
**Status:** Accepted risk — waiting for owner decision

**Description.** The form can be posted from any origin with the public access key. The free Web3Forms plan allows 250 submissions a month. A script can fill that quota, and Web3Forms' own server-side spam filter is the only gate.
**PoC (safe, no request sent).** Read the endpoint and key from the bundle: `grep -o "api.web3forms.com" dist/assets/*.js`. The key is also readable in `Contact.tsx` output. A `fetch` with `{access_key, name, email, message}` is enough; the honeypot is a local check only.
**Impact.** Inbox spam, quota exhaustion, missed real enquiries.
**Why not fixed here.** A CAPTCHA changes the form layout and needs a site key from the owner. That is a functional change, so it is paused on purpose (see Round 2, R-02).
**Options.** (a) hCaptcha on the free Web3Forms plan; (b) Cloudflare Turnstile; (c) Web3Forms Pro "Trusted Domains" to lock the key to the final domain.

### SEC-03 — Input checks only in HTML attributes
**Severity:** Low — CVSS 3.1 `AV:N/AC:L/PR:N/UI:R/S:U/C:N/I:L/A:N`
**Where:** `src/components/Contact.tsx`
**Status:** Fixed

**Description.** `required`, `minLength`, `maxLength` and `type="email"` were the only checks. A scripted submit or a disabled attribute skips them all.
**PoC (safe, run in the browser console).** Fill the form, then `form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))` with `email = "not-an-email"`. Before the fix this fell through to the send path.
**Impact.** Malformed or oversized data reaches the inbox; harder spam.
**Fix.** `src/lib/contact.ts`: trim, strip control characters and line breaks from single-line fields, cap every length, validate the email with a linear, bounded pattern, keep newlines only in the message body. `Contact.tsx` calls it before anything else and shows a generic message on failure.

### SEC-04 — No cooldown on the form
**Severity:** Low — CVSS 3.1 `AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:L/A:N`
**Where:** `src/components/Contact.tsx`
**Status:** Fixed (client-side, bypassable by design)

**Description.** Repeated submits were allowed with no delay.
**PoC.** Click submit twice: two requests, two emails.
**Impact.** Accidental double sends and cheap scripted abuse.
**Fix.** 30-second cooldown per browser session in `sessionStorage` (`checkCooldown`), with a clear message. A cleared storage or a fresh tab skips it; this is a speed bump, not a control.

### SEC-05 — Public access key works from any origin
**Severity:** Low — CVSS 3.1 `AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N`
**Where:** `src/components/Contact.tsx`, build output
**Status:** Accepted risk

**Description.** `VITE_WEB3FORMS_KEY` is inlined into the JS bundle. That is how Web3Forms works by design: the key is an alias to one inbox, not a secret. No domain restriction is set, because that is a paid feature.
**PoC.** `grep -o "access_key" dist/assets/*.js` and read the neighbouring string; or open DevTools → Sources.
**Impact.** Anyone can send mail to the owner's inbox through the form. They cannot read the inbox, the account or other submissions.
**Decision.** Accepted. The honeypot and Web3Forms' server filter stay in front of it. Enabling "Trusted Domains" on Pro is the upgrade path.

### SEC-06 — CSP gaps and no isolation header
**Severity:** Low — CVSS 2.6 `AV:N/AC:H/PR:N/UI:R/S:U/C:L/I:N/A:N`
**Where:** `vercel.json`
**Status:** Fixed

**Description.** The policy had `script-src 'self'` and `object-src 'none'` (good) but no `frame-src`, `worker-src`, `manifest-src` or `upgrade-insecure-requests`, and the response had no `Cross-Origin-Opener-Policy`.
**Fix.** Added those four directives to the CSP in `vercel.json` and `public/_headers`, plus `Cross-Origin-Opener-Policy: same-origin`. `style-src` keeps `'unsafe-inline'` because React writes `style` attributes; `script-src` does **not** allow inline script.
**Retest.** Header served locally contains every directive; build and page render unchanged (§5).

### SEC-07 — No `robots.txt` or `security.txt`
**Severity:** Info — CVSS 0.0
**Where:** `public/`
**Status:** Fixed
**Fix.** `public/robots.txt` (allow all, states there are no private paths) and `public/.well-known/security.txt` (contact, expiry 2027-06-30, three languages). Both verified in `dist/`.

### SEC-08 — Soft 404 on hosts that rewrite every path
**Severity:** Info — CVSS 0.0
**Where:** hosting configuration
**Status:** Accepted / documented

**Description.** With an SPA rewrite, `/.env`, `/.git/config` or `/anything` returns `index.html` with `200` instead of `404`.
**PoC.** On a local static serve with a catch-all: `curl -o /dev/null -w "%{http_code}" http://127.0.0.1:4176/.env` → `200`, body is the HTML page (1,908 bytes).
**Impact.** No file disclosure: the response is the public page, not the file. Only probe noise and misleading status codes.
**Decision.** Vercel's filesystem handler returns 404 for unknown files, so no rewrite is configured. If the site moves to a host that needs a catch-all rewrite, keep asset paths outside the rewrite rule.

### SEC-09 — Unused dependency
**Severity:** Info — CVSS 0.0
**Where:** `package.json`
**Status:** Fixed
**Description.** `lucide-react` was installed and never imported (the icons are local SVG components in `src/components/icons.tsx`). Every dependency is supply-chain surface.
**Fix.** `npm uninstall lucide-react`; build still passes; bundle dropped about 1.7 kB.

### SEC-10 — Dev server listens on all interfaces
**Severity:** Info — CVSS 0.0
**Where:** `vite.config.ts` (`server.host: true`)
**Status:** Accepted (development only)
**Description.** `npm run dev` binds `0.0.0.0`, so anyone on the same network can open the dev server. The production build is static and unaffected.
**Decision.** Kept, because preview tunnels need it. Do not run the dev server on an untrusted network.

### SEC-11 — No ignore file inside the project folder
**Severity:** Info — CVSS 0.0
**Where:** `portfolio/`
**Status:** Fixed
**Description.** The repo root `.gitignore` covers `.env`, but a standalone copy (the zip) had no ignore file, so a future commit there could add `.env` or `node_modules`.
**Fix.** Added `portfolio/.gitignore` with `node_modules/`, `dist/`, `.env`, `.env.*` (keeping `.env.example`), logs and `.DS_Store`.

### SEC-12 — Google Fonts without Subresource Integrity
**Severity:** Info — CVSS 0.0
**Where:** `index.html`
**Status:** Mitigated / accepted
**Description.** The stylesheet comes from `fonts.googleapis.com`. CSS cannot use SRI in practice (the file changes), so a compromise of that CDN could inject CSS.
**Mitigation.** CSP limits `style-src` to `'self'`, `'unsafe-inline'` and `fonts.googleapis.com`; `font-src` to `'self'` and `fonts.gstatic.com`. No script can come from there. Self-hosting the fonts would remove the dependency entirely — a design-neutral change, available on request.

---

## 4. Prioritised remediation list

1. ~~Add security headers for non-Vercel hosts~~ — done (`public/_headers`).
2. ~~Tighten the CSP and add COOP~~ — done.
3. ~~Validate form input in JavaScript~~ — done (`src/lib/contact.ts`).
4. ~~Add a submission cooldown~~ — done.
5. ~~Remove the unused dependency~~ — done.
6. ~~Add `robots.txt`, `security.txt`, local `.gitignore`, CI audit, Dependabot, `SECURITY.md`~~ — done.
7. **Decide on CAPTCHA** (hCaptcha or Turnstile) — needs owner approval, changes the form.
8. Optional: self-host the fonts; enable Web3Forms Trusted Domains on Pro.

---

## 5. Verification after the fixes

| Check | Method | Result |
| --- | --- | --- |
| Typecheck + production build | `npm run build` | Pass, 0 errors |
| Dependency audit | `npm audit --omit=dev` | 0 vulnerabilities |
| Headers on the real files | local server sending the `_headers` set, `curl -I /` | CSP, HSTS, XFO, nosniff, Referrer-Policy, Permissions-Policy, COOP all present |
| `robots.txt`, `security.txt` in the output | `find dist` | Present |
| No source maps or `.env` in the output | `find dist -name '*.map' -o -name '.env*'` | None |
| Invalid email with native validation skipped | submit event with `not-an-email` | Blocked with the "check the fields" message |
| XSS payload in the name field | `<img src=x onerror=…>` plus a CRLF and `Bcc:` line | No element added, no handler ran, `mailto` body percent-encoded, no raw CR/LF or `<` |
| Cooldown | two submits in a row | Second submit shows the 30-second message |
| Fonts and styles under the new CSP | header set on the built page | Font loads, background colour applied, layout unchanged |

**Not verified.** CSP enforcement in a browser was not observed: the preview proxy rewrites the `Content-Security-Policy` response header to `frame-ancestors *` and drops the policy. The header is confirmed on the wire with `curl` against a local server, and the directives are standard, but a browser-side confirmation has to run on the real host. See Round 2, R-01.

**Out of scope.** The live Vercel deployment, Web3Forms' own service, the demo sites linked under Work, and the other projects in this repository.

---

## 6. Security posture

**Before.** No headers off Vercel, HTML-only validation, no cooldown, no CAPTCHA, no public security files, an unused dependency, and no CI check on dependencies.

**After.** One reviewed header set in two places, JavaScript input checks with length caps and control-character stripping, a cooldown, a honeypot, a public security policy with a reporting address, weekly Dependabot updates, a CI job that audits and builds and refuses a `dist` that contains source maps or env files, and a smaller dependency tree.

**Remaining risk.** Automated form submissions (Medium, needs a CAPTCHA decision) and the public access key (Low, accepted). Everything else is informational.
