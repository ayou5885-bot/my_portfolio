# Post-deploy checklist

Do these steps in order after you have a domain and hosting. Each one has a
pass condition. If a step fails, stop and fix it before the next step.

## 0. What you need first

1. A domain, for example `ayo-web.studio`.
2. A Vercel project connected to this repository, root directory `portfolio`.
3. A Cloudflare account (free) for Turnstile.
4. The Web3Forms access key for `ayou5885@gmail.com`.

## 1. Create the Turnstile widget

1. Cloudflare dashboard → Turnstile → Add widget.
2. Hostname: your domain, for example `ayo-web.studio`. Add `www` only if you
   serve it.
3. Widget mode: Managed.
4. Copy the **site key** (`0x...`) and the **secret key**.

Keep the secret out of every file. It goes only into the host's environment.

## 2. Set the environment variables in Vercel

Project → Settings → Environment Variables. Add all four for Production (and
Preview if you use preview deployments):

| Name | Value | Visible to browser |
| --- | --- | --- |
| `SITE_URL` | `https://ayo-web.studio` | yes |
| `VITE_TURNSTILE_SITE_KEY` | your Turnstile site key | yes |
| `TURNSTILE_SECRET` | your Turnstile secret | **no** |
| `WEB3FORMS_KEY` | your Web3Forms access key | **no** |

`SITE_URL` must be the origin only: HTTPS, no path, no trailing slash.

## 3. Deploy and confirm the build gate ran

1. Deploy. The build runs `node scripts/check-env.mjs` first.
2. **Pass:** the deploy builds and the log says `Environment OK (production)`.
3. **Fail:** the build stops with a list of missing variables. Fix step 2 and
   redeploy. A failing build here is correct: it means the form would not work.

## 4. Check the endpoint

```bash
# Wrong method must be refused
curl -i -X GET https://ayo-web.studio/api/contact
# Expect: 405 and Allow: POST

# Wrong origin must be refused
curl -i -X POST https://ayo-web.studio/api/contact \
  -H 'Content-Type: application/json' -H 'Origin: https://evil.example' \
  -d '{"name":"a","email":"a@b.co","message":"hello there friend","turnstileToken":"x"}'
# Expect: 403 and no Access-Control-Allow-Origin header

# Same-origin request without a valid token must be refused
curl -i -X POST https://ayo-web.studio/api/contact \
  -H 'Content-Type: application/json' -H 'Origin: https://ayo-web.studio' \
  -d '{"name":"Test","email":"test@example.com","message":"Post deploy test message","turnstileToken":"invalid-token-value-000000"}'
# Expect: 403 (captcha). It must not be 200.
```

## 5. Send one real message

1. Open `https://ayo-web.studio/#contact` in a private window.
2. Fill the form and solve the widget. Submit.
3. **Pass:** the page shows the success message and the mail arrives at
   `ayou5885@gmail.com`, with a working Reply-To.
4. Check the spam folder, then mark the message as "not spam". Web3Forms
   deliveries often land in Promotions or Spam at first.
5. Submit a second time straight away: **pass** is a "wait" message or a 429,
   not a second mail.

## 6. Check headers and CSP on the live site

```bash
curl -sI https://ayo-web.studio | grep -iE 'content-security|strict-transport|x-frame|x-content|referrer|permissions|cross-origin'
```

**Pass:** all seven headers, and the CSP is the project one: `script-src 'self'
https://challenges.cloudflare.com`, `style-src 'self'`, `font-src 'self'`, no
`unsafe-inline`, no `unsafe-eval`, no `*`.

If you see `frame-ancestors *` only, a proxy is replacing the header. Move the
header set to the layer that terminates TLS.

Then in the browser: DevTools → Console, reload, **pass** is zero CSP errors.

## 7. Scanner grades

| Tool | URL | Target | If lower |
| --- | --- | --- | --- |
| securityheaders.com | `https://securityheaders.com/?q=https://ayo-web.studio` | **A+** | An `A` usually means a missing `Permissions-Policy` or COOP. Copy the value from `vercel.json` exactly. |
| Mozilla Observatory | `https://developer.mozilla.org/en-US/observatory/analyze?host=ayo-web.studio` | **A+** | It deducts for missing `Cross-Origin-Resource-Policy`, `X-Permitted-Cross-Domain-Policies` and `interest-cohort`. Add them in `vercel.json` and `public/_headers`, then re-run `npm run verify:csp`. |
| SSL Labs | `https://www.ssllabs.com/ssltest/analyze.html?d=ayo-web.studio` | **A+** | An `A` is normally TLS 1.0/1.1 still enabled or no HSTS preload. Disable old TLS versions at the host. |

These scanners are external services. They are not part of the build, and no
result above can be produced before the site is live.

## 8. Check the public files

```bash
curl -s https://ayo-web.studio/.well-known/security.txt    # Contact, Expires, Canonical, Policy
curl -s https://ayo-web.studio/SECURITY.md | head -3       # the policy is published
curl -sI https://ayo-web.studio/.env                        # must be 404, never 200 with content
curl -sI https://ayo-web.studio/.git/config                 # must be 404
```

## 9. Re-run the local browser check after any change

```bash
cd portfolio
SITE_URL=http://localhost:3000 VITE_TURNSTILE_SITE_KEY=<test key> npm run build
npm run verify:csp
```

**Pass:** `CSP check passed`, no violations, fonts loaded, Turnstile token
received.

## 10. If something goes wrong

1. Roll back in Vercel: Deployments → the last good one → Promote to Production.
2. Rotate the Turnstile secret and the Web3Forms key if you think either leaked
   (see "Key rotation" in `SECURITY.md`).
3. Keep the site up with the form disabled rather than shipping a broken form:
   remove `VITE_TURNSTILE_SITE_KEY` and the build will refuse to deploy.
