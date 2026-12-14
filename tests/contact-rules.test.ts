import { describe, expect, it } from 'vitest'
import {
  LIMITS,
  normaliseEmail,
  normaliseMessage,
  oneLine,
  readFields,
  readToken,
} from '../src/lib/contact-rules'

describe('oneLine', () => {
  it('turns CR and LF into a space, so no mail header can be added', () => {
    expect(oneLine('Bob\r\nBcc: evil@example.com', 80)).toBe('Bob Bcc: evil@example.com')
    expect(oneLine('Bob\u0000Bcc', 80)).toBe('Bob Bcc')
  })

  it('drops bidi overrides and the BOM', () => {
    expect(oneLine('Ayo\u202Eevil\u2066x\uFEFF', 80)).toBe('Ayoevilx')
    expect(oneLine('\u202A\u202B\u202C\u202D\u202E', 80)).toBe('')
  })

  it('keeps Arabic text untouched', () => {
    expect(oneLine('أيوب بن علي', 80)).toBe('أيوب بن علي')
  })

  it('keeps zero-width joiners used by Arabic and Persian names', () => {
    expect(oneLine('علی\u200Cرضا', 80)).toBe('علی\u200Cرضا')
  })

  it('caps the value and trims edges', () => {
    const long = oneLine('  ' + 'Z'.repeat(500) + '  ', LIMITS.name.max)
    expect(long).toHaveLength(80)
    expect(oneLine('  a  ', 10)).toBe('a')
  })

  it('returns an empty string for non-strings', () => {
    expect(oneLine(undefined, 10)).toBe('')
    expect(oneLine(['a'], 10)).toBe('')
    expect(oneLine({ a: 1 }, 10)).toBe('')
  })
})

describe('normaliseEmail', () => {
  it('accepts a normal address and lowercases it', () => {
    expect(normaliseEmail('Bob@Example.COM')).toBe('bob@example.com')
    expect(normaliseEmail('a@b.co')).toBe('a@b.co')
  })

  it('rejects malformed addresses', () => {
    for (const value of ['not-an-email', 'a@b', 'a@@b.co', '', 'a@b.c', '@b.co', 'a@.co']) {
      expect(normaliseEmail(value), value).toBeNull()
    }
  })

  it('removes whitespace before checking, so a padded address still works', () => {
    expect(normaliseEmail('  bob@example.com ')).toBe('bob@example.com')
    expect(normaliseEmail('bob@example.com\t')).toBe('bob@example.com')
  })

  it('rejects header injection', () => {
    expect(normaliseEmail('bob@example.com\r\nBcc: evil@example.com')).toBeNull()
    expect(normaliseEmail('bob@example.com\nCc: x@y.z')).toBeNull()
  })

  it('rejects non-ASCII lookalike domains', () => {
    expect(normaliseEmail('bob@\u0435xample.com')).toBeNull()
    expect(normaliseEmail('b\u043eb@example.com')).toBeNull()
  })

  it('rejects an address longer than the limit', () => {
    expect(normaliseEmail(`${'a'.repeat(120)}@b.co`)).toBeNull()
  })
})

describe('normaliseMessage', () => {
  it('caps at 4000 characters', () => {
    expect(normaliseMessage('A'.repeat(5000))).toHaveLength(4000)
  })

  it('normalises line endings and drops control characters', () => {
    expect(normaliseMessage('one\r\ntwo\rthree\u0000four')).toBe('one\ntwo\nthreefour')
  })

  it('rejects a body shorter than the minimum', () => {
    expect(normaliseMessage('   ')).toBeNull()
    expect(normaliseMessage('short')).toBeNull()
  })

  it('keeps Arabic and newlines', () => {
    expect(normaliseMessage('سطر أول\nسطر ثانٍ')).toBe('سطر أول\nسطر ثانٍ')
  })
})

describe('readFields', () => {
  const good = {
    name: 'Amina',
    email: 'amina@example.com',
    business: 'Shop or retail',
    message: 'I need a shop site, soon.',
  }

  it('returns clean fields for a valid form', () => {
    expect(readFields(good)).toEqual(good)
  })

  it('rejects a missing or bad field', () => {
    expect(readFields({ ...good, name: 'A' })).toBeNull()
    expect(readFields({ ...good, email: 'nope' })).toBeNull()
    expect(readFields({ ...good, message: 'too short' })).toBeNull()
    expect(readFields({ ...good, name: 42 })).toBeNull()
  })

  it('strips a name made only of controls', () => {
    expect(readFields({ ...good, name: '\u202A\u202B' })).toBeNull()
  })
})

describe('readToken', () => {
  it('accepts a normal token', () => {
    expect(readToken('0.abc_' + 'x'.repeat(30))).toMatch(/^0\./)
  })

  it('rejects short, long, control and non-string values', () => {
    expect(readToken('short')).toBeNull()
    expect(readToken('x'.repeat(5000))).toBeNull()
    expect(readToken('x'.repeat(30) + '\u0000')).toBeNull()
    expect(readToken(undefined)).toBeNull()
    expect(readToken(12345)).toBeNull()
  })
})
