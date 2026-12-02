import { clerkClient } from '@clerk/nextjs/server'
import * as Sentry from '@sentry/nextjs'

/** Display names for a set of Clerk user ids (first + last, else email). */
export async function displayNames(ids: Iterable<string>): Promise<Record<string, string>> {
  const unique = Array.from(new Set(ids)).filter(Boolean)
  if (unique.length === 0) return {}
  try {
    const client = await clerkClient()
    const { data } = await client.users.getUserList({ userId: unique, limit: 100 })
    return Object.fromEntries(data.map(u => [
      u.id,
      [u.firstName, u.lastName].filter(Boolean).join(' ') || u.emailAddresses[0]?.emailAddress || 'Team member',
    ]))
  } catch (err) {
    Sentry.captureException(err, { tags: { area: 'library', op: 'display_names' } })
    return {}
  }
}
