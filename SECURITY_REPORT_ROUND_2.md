# Security report — Round 2

**Target:** the same static portfolio, after the Round 1 fixes.
**Mindset:** an attacker who has read `SECURITY_REPORT_ROUND_1.md`, knows the access key is public, and wants to skip every client-side check.
**Date:** 12 December 2026
**Branch:** `security-hardening`

---

## 1. Summary

Round 2 found no new exploitable defect in the code. The fixes from Round 1 hold against payloads and sequence attacks:

- DOM XSS through the form: blocked (React escapes; the value never becomes HTML).
- CRLF / header injection through the name field into the `mailto:` link: blocked (percent-encoded, no raw `<`, CR or LF).
- Oversized input: capped at 4,000 characters, and the cap is visible in the generated mail body.
- Honeypot: a filled trap is dropped silently, with no request and no message.
- Traversal and hidden-file probes: only public files are served; unknown paths return the page, never a file from disk.
- No source maps, no `.env`, no prototype-pollution sink, no open redirect, no ReDoS pattern, no dependency-confusion target.

One real weakness remains, and it cannot be fixed in a static build: **client-side controls are advisory**. The cooldown, the honeypot and the validation can all be skipped by a script that posts to Web3Forms directly. That needs a CAPTCHA or a paid domain lock. It is recorded as R-02 and left for the owner to decide, because it changes the form.

| Severity | Found | Fixed | Accepted |
| --- | --- | --- | --- |
| Critical | 0 | 0 | 0 |
| High | 0 | 0 | 0 |
| Medium | 1 | 0 | 1 |
| Low | 0 | 0 | 0 |
| Info | 3 | 0 | 3 |

---

## 2. Findings

### R-01 — CSP enforcement cannot be observed through the preview proxy
**Severity:** Info — CVSS 0.0
**Where:** Freebuff preview proxy (environment, not the project)
**Status:** Accepted limitation

**Description.** The preview proxy replaces the response header. Asking the served page for its own headers returns `content-security-policy: frame-ancestors *` and drops the project policy.
**PoC (safe).** `fetch(location.href).then(r => [...r.headers])` in the preview page → the CSP value is `frame-ancestors *`.
**Impact.** No impact on a real host. It does mean that a browser-side CSP test must run on Vercel or on the final domain, not in the preview panel.
**Action.** Verified the header with `curl` against a local server that sends the exact `_headers` set. Add a one-line check after the first real deploy: `curl -sI https://your-domain | grep -i content-security-policy`.

### R-02 — Client-side controls are advisory; direct POST skips all of them
**Severity:** Medium — CVSS 5.3 `AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:L/A:L`
**Where:** `src/lib/contact.ts`, `src/components/Contact.tsx`, Web3Forms endpoint
**Status:** Accepted risk — needs an owner decision

**Description.** Every guard added in Round 1 runs in the browser. An attacker can:
1. clear `sessionStorage` or open a new tab to reset the cooldown (each tab has its own storage),
2. leave the honeypot empty and still post with `fetch`, because a hidden field is a local check, not a server rule,
3. skip the page completely and call `https://api.web3forms.com/submit` with the public key.
**PoC (safe, described not executed against the live service).** `POST` the same JSON the page builds, from `curl` or a script; the request never touches the cooldown or the honeypot.
**Impact.** The 250-a-month free quota can be consumed, and the inbox can receive junk. Web3Forms' own server-side spam filter is the only remaining gate.
**Why not fixed now.** A CAPTCHA changes the form layout and needs a site key. The brief says to pause before changes that alter core functionality, so this waits for approval.
**Recommended fix, in order of cost.**
1. **Cloudflare Turnstile** (free, invisible in most cases): add the widget to `Contact.tsx`, send `cf-turnstile-response` in the payload, verify the header change in `vercel.json` (`script-src 'self' https://challenges.cloudflare.com`, `frame-src https://challenges.cloudflare.com`, `connect-src … https://challenges.cloudflare.com`).
2. **hCaptcha** on the free Web3Forms plan: no CSP change beyond `https://hcaptcha.com` and `https://*.hcaptcha.com`.
3. **Web3Forms Pro "Trusted Domains"**: no code change, locks the key to one domain; leaves a determined script with a browser free to act.

### R-03 — `security.txt` has an expiry date
**Severity:** Info — CVSS 0.0
**Where:** `public/.well-known/security.txt`
**Status:** Accepted, with a reminder

**Description.** The file expires on 2027-06-30. A stale `security.txt` is ignored by scanners and by researchers.
**Action.** Renew the `Expires` line each June, and add `Canonical` and `Policy` once the final domain exists (they are commented out now on purpose, to avoid publishing a placeholder URL).

### R-04 — Honeypot is bypassable by design
**Severity:** Info — CVSS 0.0
**Where:** `src/components/Contact.tsx`
**Status:** Accepted

**Description.** The trap only stops naive bots that fill every field. It is not a security control; it is a filter. Kept because it costs nothing and catches simple crawlers.

---

## 3. Attempts that failed (no action needed)

| Attack | Payload / method | Result |
| --- | --- | --- |
| DOM XSS via form field | `<img src=x onerror="window.__xss=1">` in the name, submitted with native validation bypassed | No element added, handler never ran, `window.__xss` undefined |
| CRLF / mail header injection | `\r\nBcc: evil@example.com` in the name → `mailto:` body | Percent-encoded; no raw `<`, CR or LF in the href |
| Oversized input | 5,000-character message | Cut to 4,000 in the generated body |
| Double submit / quota burn from one tab | Two submits in a row | Second one blocked by the 30-second cooldown |
| Honeypot bypass attempt | Fill `#company` like a bot | Silently dropped, no status change |
| Path traversal | `GET /../../.env` with `--path-as-is` on a local static server | No file outside the root; the page is returned (soft 404, see SEC-08) |
| Hidden-file probes | `/.env`, `/.git/config`, `/package.json`, `/src/main.tsx` | No file content served |
| Prototype pollution | Field names such as `__proto__` / `constructor` | Input is only read as strings; no dynamic key assignment |
| ReDoS | Very long email local part | Email is capped at 120 characters before the regex; the pattern is linear |
| Open redirect | Try `?next=//evil.test`, hash tricks | No URL parameter is read anywhere in the app |
| Clickjacking | Embed the page in an iframe | `X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'` (header set; see R-01 for the preview caveat) |
| Dependency confusion | Look for scoped private packages or an unlocked install | No scoped deps, lockfile committed with integrity hashes, CI uses `npm ci` |
| Source-map disclosure | `find dist -name '*.map'` | None |
| Key exfiltration to a third party | Inspect `connect-src` | Only `'self'` and `https://api.web3forms.com` |
| Supply-chain slip-in | Unused package in `package.json` | Removed in Round 1 (`lucide-react`) |

---

## 4. Re-test of the Round 1 fixes

| Round 1 item | This round's test | Status |
| --- | --- | --- |
| SEC-03 input validation | Scripted submit with a bad email, then with an XSS/CRLF payload | Holds |
| SEC-04 cooldown | Two submits, then a fresh tab | Holds per tab; bypass per tab is R-02 |
| SEC-06 CSP and COOP | Header on the wire via `curl` | Present; browser enforcement unverified (R-01) |
| SEC-07 public files | Request `robots.txt` and `/.well-known/security.txt` | 200, correct content |
| SEC-09 unused dependency | `npm ls --depth=0` | Absent |
| SEC-11 local ignore file | `git check-ignore portfolio/.env` | Ignored |

---

## 5. Verdict

**Exploitable now:** nothing in the code. The strongest remaining path is spam through the public form key, which is a service-plan problem, not a code defect.

**Before the first real deploy:**
1. Decide on Turnstile (recommended) or hCaptcha; I can integrate it in one change.
2. Set `VITE_WEB3FORMS_KEY` in Vercel, redeploy, and send one test message.
3. Run `curl -sI https://your-domain | grep -iE 'content-security|strict-transport|x-frame'` and confirm the policy is the project one, not a proxy one.
4. Add `Canonical` and `Policy` to `security.txt`, and a real domain to `robots.txt` if a sitemap is added later.
