import { describe, it, expect } from 'vitest'
import { expiresAtFrom, linkState, cleanLabel, samplePath } from '../rules'
import { newLinkToken, LINK_TOKEN_PATTERN } from '../token'

describe('client links', () => {
  it('makes 32-character URL-safe keys', () => {
    expect(newLinkToken(Buffer.alloc(24, 255))).toBe('_'.repeat(32))
    for (let i = 0; i < 50; i++) expect(newLinkToken()).toMatch(LINK_TOKEN_PATTERN)
    expect(new Set(Array.from({ length: 50 }, () => newLinkToken())).size).toBe(50)
  })

  it('works out the end date', () => {
    const now = new Date('2026-12-24T00:00:00Z')
    expect(expiresAtFrom(30, now)?.toISOString()).toBe('2027-01-23T00:00:00.000Z')
    expect(expiresAtFrom(null, now)).toBeNull()
  })

  it('reads the state of a link', () => {
    const now = new Date('2026-12-24T00:00:00Z')
    expect(linkState({ expires_at: null, revoked_at: null }, now)).toBe('active')
    expect(linkState({ expires_at: '2027-01-01T00:00:00Z', revoked_at: null }, now)).toBe('active')
    expect(linkState({ expires_at: '2026-12-01T00:00:00Z', revoked_at: null }, now)).toBe('expired')
    expect(linkState({ expires_at: null, revoked_at: '2026-12-20T00:00:00Z' }, now)).toBe('turned-off')
  })

  it('cleans client names', () => {
    expect(cleanLabel('  Town of   Bath DPW ')).toBe('Town of Bath DPW')
    expect(cleanLabel('')).toBeNull()
    expect(cleanLabel('x'.repeat(121))).toBeNull()
    expect(cleanLabel(42)).toBeNull()
  })

  it('builds the sample address', () => {
    expect(samplePath('abc_-')).toBe('/sample?k=abc_-')
  })
})
