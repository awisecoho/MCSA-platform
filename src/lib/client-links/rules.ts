/**
 * Private links to the client sample page. Each client gets their own link
 * with a random key, so one link can be turned off without touching the rest.
 * Nothing here needs Node, so the admin page can use it in the browser.
 */

/** How long a new link works. Null means until it is turned off. */
export const EXPIRY_CHOICES = [
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
  { days: 180, label: '6 months' },
  { days: null, label: 'Until I turn it off' },
] as const

export const DEFAULT_EXPIRY_DAYS = 90

export function expiresAtFrom(days: number | null, now = new Date()): Date | null {
  if (days === null) return null
  return new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
}

export type LinkState = 'active' | 'expired' | 'turned-off'

export function linkState(
  link: { expires_at: string | Date | null; revoked_at: string | Date | null },
  now = new Date(),
): LinkState {
  if (link.revoked_at) return 'turned-off'
  if (link.expires_at && new Date(link.expires_at).getTime() <= now.getTime()) return 'expired'
  return 'active'
}

/** Trims a client name typed by Andy, or returns null when it can't be used. */
export function cleanLabel(input: unknown): string | null {
  if (typeof input !== 'string') return null
  const label = input.replace(/\s+/g, ' ').trim()
  return label.length >= 1 && label.length <= 120 ? label : null
}

export function samplePath(token: string): string {
  return `/sample?k=${encodeURIComponent(token)}`
}
