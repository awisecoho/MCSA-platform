/**
 * Shared plumbing for /api/library routes: access checks, audit logging
 * and error handling, so each route only holds its own logic.
 */
import { NextResponse } from 'next/server'
import * as Sentry from '@sentry/nextjs'
import { ZodError } from 'zod'
import { getUserAccess, type LibraryAccess, type UserAccess } from '@/lib/auth'
import { pool } from '@/lib/db'
import { StorageNotConfiguredError } from '@/lib/storage'
import { WorkflowError } from './workflow'
import { firstIssue } from './schemas'

export class HttpError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message)
  }
}

export async function logActivity(
  clerkId: string | null,
  eventType: string,
  itemId: string | null,
  metadata: Record<string, unknown> = {},
): Promise<void> {
  try {
    await pool.query(
      `INSERT INTO mcsa_activity_log (clerk_id, event_type, resource_id, metadata) VALUES ($1, $2, $3, $4)`,
      [clerkId, eventType, itemId, JSON.stringify(metadata)],
    )
  } catch (err) {
    // Logging must never break the request, but we want to know it failed.
    Sentry.captureException(err, { tags: { area: 'library', op: 'activity_log' } })
  }
}

type Handler<P> = (ctx: { access: UserAccess & { userId: string }; params: P; req: Request }) => Promise<Response>

/**
 * Wraps a route handler: requires sign-in and the given library permission,
 * logs denials, and turns known errors into JSON responses.
 */
export function withLibrary<P = Record<string, string>>(permission: keyof LibraryAccess, handler: Handler<P>) {
  return async (req: Request, context: { params: P }) => {
    let access: UserAccess
    try {
      access = await getUserAccess()
    } catch (err) {
      Sentry.captureException(err, { tags: { area: 'library' } })
      return NextResponse.json({ error: 'Could not check access' }, { status: 500 })
    }

    if (!access.userId) {
      return NextResponse.json({ error: 'Sign in required' }, { status: 401 })
    }
    if (!access.library[permission]) {
      await logActivity(access.userId, 'library_access_denied', null, {
        permission, method: req.method, path: new URL(req.url).pathname, role: access.role,
      })
      return NextResponse.json({ error: 'You do not have access to the library' }, { status: 403 })
    }

    try {
      return await handler({ access: access as UserAccess & { userId: string }, params: context.params, req })
    } catch (err) {
      if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status })
      if (err instanceof WorkflowError) {
        if (err.status === 403) {
          await logActivity(access.userId, 'library_access_denied', null, {
            reason: err.message, method: req.method, path: new URL(req.url).pathname,
          })
        }
        return NextResponse.json({ error: err.message }, { status: err.status })
      }
      if (err instanceof ZodError) return NextResponse.json({ error: firstIssue(err) }, { status: 400 })
      if (err instanceof StorageNotConfiguredError) {
        return NextResponse.json({ error: 'File storage is not set up yet.' }, { status: 503 })
      }
      Sentry.captureException(err, { tags: { area: 'library' } })
      console.error('[library]', err)
      return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
    }
  }
}

/** Parse a JSON body, turning malformed JSON into a 400. */
export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json()
  } catch {
    throw new HttpError('Request body must be JSON', 400)
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export function assertUuid(id: string, what = 'id'): string {
  if (!UUID_RE.test(id)) throw new HttpError(`Invalid ${what}`, 400)
  return id
}
