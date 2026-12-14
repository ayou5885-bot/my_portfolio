/**
 * Vendors the fonts the site uses into public/fonts and writes src/fonts.css.
 * Run once, commit the output; the build never contacts Google.
 */
import { createHash } from 'node:crypto'
import { mkdir, writeFile, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

const FAMILIES = [
  'Bricolage+Grotesque:opsz,wght@12..96,300..700',
  'IBM+Plex+Mono:wght@400;500',
  'IBM+Plex+Sans:wght@300;400;500;600',
  'IBM+Plex+Sans+Arabic:wght@300;400;500;600',
  'Noto+Kufi+Arabic:wght@400..700',
]

const OUT_DIR = new URL('../public/fonts/', import.meta.url)
const CSS_OUT = new URL('../src/fonts.css', import.meta.url)

const url = `https://fonts.googleapis.com/css2?${FAMILIES.map((f) => `family=${f}`).join(
  '&',
)}&display=swap`

const css = await (await fetch(url, { headers: { 'User-Agent': UA } })).text()
if (!css.includes('@font-face')) throw new Error('Google Fonts returned no @font-face rules')

await rm(OUT_DIR, { recursive: true, force: true })
await mkdir(OUT_DIR, { recursive: true })

const seen = new Map()
let out = css
const matches = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2)\)/g)]
for (const [full, remote] of matches) {
  if (seen.has(remote)) {
    out = out.replaceAll(full, `url(/fonts/${seen.get(remote)})`)
    continue
  }
  const body = Buffer.from(await (await fetch(remote, { headers: { 'User-Agent': UA } })).arrayBuffer())
  const name = `${createHash('sha256').update(remote).digest('hex').slice(0, 12)}.woff2`
  await writeFile(new URL(name, OUT_DIR), body)
  seen.set(remote, name)
  out = out.replaceAll(full, `url(/fonts/${name})`)
}

if (out.includes('fonts.gstatic.com') || out.includes('fonts.googleapis.com')) {
  throw new Error('a Google URL survived the rewrite')
}

await writeFile(
  CSS_OUT,
  `/* Vendored from Google Fonts. Regenerate with: node scripts/vendor-fonts.mjs */\n${out}\n`,
)

console.log(`wrote ${seen.size} woff2 files and src/fonts.css (${out.length} bytes)`)
if (!existsSync(CSS_OUT)) throw new Error('fonts.css missing')
