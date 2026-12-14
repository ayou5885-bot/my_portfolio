import { spawnSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

const CLEAR = ['SITE_URL', 'VITE_TURNSTILE_SITE_KEY', 'TURNSTILE_SECRET', 'WEB3FORMS_KEY', 'VERCEL', 'REQUIRE_PROD_ENV']

function baseEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env }
  for (const key of CLEAR) delete env[key]
  return env
}

function run(extra: NodeJS.ProcessEnv) {
  return spawnSync(process.execPath, ['scripts/check-env.mjs'], {
    env: { ...baseEnv(), ...extra },
    encoding: 'utf8',
  })
}

const TEST_KEY = '1x00000000000000000000AA'

describe('build environment gate', () => {
  it('stops when every variable is missing', () => {
    const result = run({})
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('VITE_TURNSTILE_SITE_KEY is missing')
    expect(result.stderr).toContain('SITE_URL is missing')
  })

  it('stops when the Turnstile key looks malformed', () => {
    const result = run({ VITE_TURNSTILE_SITE_KEY: 'not-a-key', SITE_URL: 'http://localhost:3000' })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('does not look like a Turnstile site key')
  })

  it('allows a localhost build outside production', () => {
    const result = run({ VITE_TURNSTILE_SITE_KEY: TEST_KEY, SITE_URL: 'http://localhost:3000' })
    expect(result.stderr).toBe('')
    expect(result.status).toBe(0)
  })

  it('stops a production build on localhost', () => {
    const result = run({
      VITE_TURNSTILE_SITE_KEY: TEST_KEY,
      SITE_URL: 'http://localhost:3000',
      TURNSTILE_SECRET: 'secret',
      WEB3FORMS_KEY: 'key',
      VERCEL: '1',
    })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('placeholder')
  })

  it('stops a production build on a placeholder domain', () => {
    const result = run({
      VITE_TURNSTILE_SITE_KEY: TEST_KEY,
      SITE_URL: 'https://your-domain.example.com',
      TURNSTILE_SECRET: 'secret',
      WEB3FORMS_KEY: 'key',
      REQUIRE_PROD_ENV: '1',
    })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('placeholder')
  })

  it('stops a production build without the server secrets', () => {
    const result = run({
      VITE_TURNSTILE_SITE_KEY: TEST_KEY,
      SITE_URL: 'https://ayo-web.studio',
      VERCEL: '1',
    })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('TURNSTILE_SECRET is missing')
    expect(result.stderr).toContain('WEB3FORMS_KEY is missing')
  })

  it('passes a complete production environment', () => {
    const result = run({
      VITE_TURNSTILE_SITE_KEY: '0x4AAAAAAAabcdefghijklmnop',
      SITE_URL: 'https://ayo-web.studio',
      TURNSTILE_SECRET: '0x4AAAAAAAsecretvalue',
      WEB3FORMS_KEY: 'web3forms-key',
      VERCEL: '1',
    })
    expect(result.stderr).toBe('')
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('(production)')
  })

  it('rejects a SITE_URL with a path', () => {
    const result = run({ VITE_TURNSTILE_SITE_KEY: TEST_KEY, SITE_URL: 'https://ayo-web.studio/portfolio' })
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('only the origin')
  })
})
