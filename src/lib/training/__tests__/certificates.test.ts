import { describe, it, expect } from 'vitest'
import { newCertificateNumber, CERTIFICATE_NUMBER_PATTERN, certificateBlocker, recipientName, isMissingTable, normalizeCertificateNumber } from '../certificates'

describe('certificates', () => {
  it('makes readable numbers that match the pattern', () => {
    const n = newCertificateNumber(new Date('2026-12-23T00:00:00Z'), Buffer.from([0, 1, 2, 3, 31, 30, 29, 64]))
    expect(n).toBe('MCSA-2026-0123-ZYX0')
    for (let i = 0; i < 50; i++) expect(newCertificateNumber()).toMatch(CERTIFICATE_NUMBER_PATTERN)
  })

  it('normalizes typed numbers', () => {
    expect(normalizeCertificateNumber(' mcsa-2026-0123-zyx0 ')).toBe('MCSA-2026-0123-ZYX0')
  })

  it('requires modules and, where live, the quiz', () => {
    expect(certificateBlocker({ modulesComplete: false, quizRequired: false, quizPassed: false })).not.toBeNull()
    expect(certificateBlocker({ modulesComplete: true, quizRequired: true, quizPassed: false })).not.toBeNull()
    expect(certificateBlocker({ modulesComplete: true, quizRequired: true, quizPassed: true })).toBeNull()
    expect(certificateBlocker({ modulesComplete: true, quizRequired: false, quizPassed: false })).toBeNull()
  })

  it('builds the printed name', () => {
    expect(recipientName('Pat', 'Lee')).toBe('Pat Lee')
    expect(recipientName('', null, 'pat@example.com')).toBe('pat@example.com')
    expect(recipientName(null, null, null)).toBeNull()
  })

  it('recognizes a missing table', () => {
    expect(isMissingTable({ code: '42P01' })).toBe(true)
    expect(isMissingTable(new Error('x'))).toBe(false)
  })
})
