import * as Sentry from '@sentry/nextjs'
import { sentryDsn, sentryEnvironment, redactUrl } from './sentry.shared'

Sentry.init({
  dsn: sentryDsn,
  enabled: Boolean(sentryDsn),
  environment: sentryEnvironment,
  tracesSampleRate: 0.1,
  sendDefaultPii: false,
  // Session replay only on errors, with all text and media masked.
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 1.0,
  integrations: [Sentry.replayIntegration({ maskAllText: true, maskAllInputs: true, blockAllMedia: true })],
  beforeSend(event) {
    if (event.request) event.request.url = redactUrl(event.request.url)
    return event
  },
  beforeBreadcrumb(crumb) {
    if (crumb.data && typeof crumb.data.url === 'string') crumb.data.url = redactUrl(crumb.data.url)
    if (crumb.data && typeof crumb.data.to === 'string') crumb.data.to = redactUrl(crumb.data.to)
    if (crumb.data && typeof crumb.data.from === 'string') crumb.data.from = redactUrl(crumb.data.from)
    return crumb
  },
})
