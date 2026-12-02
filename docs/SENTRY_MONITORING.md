# Sentry Monitoring

Sentry captures errors from the browser, the Node.js server and the edge runtime.

## Turning it on

1. Create a Next.js project at sentry.io.
2. In Vercel → Project → Settings → Environment Variables, add:
   - `NEXT_PUBLIC_SENTRY_DSN` — the project's DSN (all environments)
   - `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` — for readable stack traces (source map upload)
3. Redeploy.

With no DSN set, Sentry is disabled and sends nothing. Local development needs no Sentry setup.

## Files

| File | Purpose |
| --- | --- |
| `sentry.shared.ts` | DSN, environment tag, URL redaction helper |
| `sentry.client.config.ts` | Browser SDK, error-only session replay |
| `sentry.server.config.ts` | Node.js runtime |
| `sentry.edge.config.ts` | Edge runtime (middleware) |
| `src/instrumentation.ts` | Loads the server/edge config; reports request errors |
| `src/app/global-error.tsx` | Root error boundary; reports and shows a retry screen |

## Privacy

- `sendDefaultPii: false` — no IP addresses or user details by default
- Query strings are stripped from URLs, breadcrumbs and requests (invite tokens, codes)
- Cookies are removed from server events
- Session replay records only when an error happens, with all text, inputs and media masked

## Environments

Events are tagged with `VERCEL_ENV` (`production`, `preview`) or `NODE_ENV` locally, so preview errors can be filtered out of production alerts.

## Reporting from code

```ts
import * as Sentry from '@sentry/nextjs'
Sentry.captureException(err, { tags: { area: 'library' } })
```
