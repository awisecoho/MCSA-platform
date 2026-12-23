/**
 * Certificates of completion. A learner gets one when every module of a
 * course is done and, if the course has a live quiz, they have passed it.
 */
import { randomBytes } from 'crypto'

// Crockford base32 without I, L, O and U, so numbers are easy to read aloud.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

/** A number like MCSA-2026-7K3D-Q9TB. */
export function newCertificateNumber(date = new Date(), bytes: Buffer = randomBytes(8)): string {
  const chars = Array.from(bytes.subarray(0, 8)).map(b => ALPHABET[b % 32]).join('')
  return `MCSA-${date.getUTCFullYear()}-${chars.slice(0, 4)}-${chars.slice(4, 8)}`
}

export const CERTIFICATE_NUMBER_PATTERN = /^MCSA-\d{4}-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/

export function normalizeCertificateNumber(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '')
}

export interface Eligibility { modulesComplete: boolean; quizRequired: boolean; quizPassed: boolean }

/** Returns null when a certificate can be issued, otherwise the reason it can't. */
export function certificateBlocker(e: Eligibility): string | null {
  if (!e.modulesComplete) return 'Finish every module of the course first.'
  if (e.quizRequired && !e.quizPassed) return 'Pass the course quiz first.'
  return null
}

/** The name printed on a certificate. */
export function recipientName(first?: string | null, last?: string | null, fallback?: string | null): string | null {
  const name = [first, last].map(s => (s ?? '').trim()).filter(Boolean).join(' ')
  return name || (fallback ?? '').trim() || null
}

/** True when Postgres says a table is missing, which means the migration has not been run yet. */
export function isMissingTable(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { code?: string }).code === '42P01'
}

export const NOT_SET_UP_MESSAGE = 'Quizzes and certificates are not switched on yet.'
