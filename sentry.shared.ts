/**
 * Shared Sentry options. Sentry stays off unless NEXT_PUBLIC_SENTRY_DSN is set,
 * so local development and preview builds without a DSN send nothing.
 */
export const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN

export const sentryEnvironment =
  process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.VERCEL_ENV || process.env.NODE_ENV || 'development'

/** Strip query strings (tokens, invite codes) from URLs before they leave the app. */
export function redactUrl(url: string | undefined): string | undefined {
  if (!url) return url
  const q = url.indexOf('?')
  return q === -1 ? url : `${url.slice(0, q)}?[redacted]`
}
