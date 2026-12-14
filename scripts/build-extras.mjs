#!/usr/bin/env node
/**
 * After `vite build`: write the real security.txt, publish the policy, and
 * refuse a dist that still contains a placeholder, a source map or an env file.
 */
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const DIST = 'dist'
const siteUrl = (process.env.SITE_URL ?? '').trim().replace(/\/+$/, '')

if (!siteUrl || !/^https?:\/\/[^/\s]+$/.test(siteUrl)) {
  console.error('Build stopped: SITE_URL must be an origin such as https://your-domain.tld')
  process.exit(1)
}

const template = await readFile('public/.well-known/security.txt', 'utf8')
const securityTxt = template.replaceAll('{{SITE_URL}}', siteUrl)
await mkdir(join(DIST, '.well-known'), { recursive: true })
await writeFile(join(DIST, '.well-known/security.txt'), securityTxt)
await copyFile('SECURITY.md', join(DIST, 'SECURITY.md'))

async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(path)))
    else out.push(path)
  }
  return out
}

const files = await walk(DIST)
const problems = []

for (const file of files) {
  const name = file.split('/').pop() ?? ''
  if (name.startsWith('.env')) problems.push(`env file in dist: ${file}`)
  if (name.endsWith('.map')) problems.push(`source map in dist: ${file}`)
}

const written = await readFile(join(DIST, '.well-known/security.txt'), 'utf8')
if (written.includes('{{')) problems.push('security.txt still contains a placeholder')
for (const required of ['Contact:', 'Expires:', 'Preferred-Languages:', 'Canonical:', 'Policy:']) {
  if (!written.includes(required)) problems.push(`security.txt is missing ${required}`)
}

if (problems.length > 0) {
  console.error('Build stopped:')
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}

console.log(`dist checked: ${files.length} files, no secrets, no source maps, security.txt complete`)
