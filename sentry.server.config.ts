import * as Sentry from '@sentry/nextjs'
import { sentryDsn, sentryEnvironment, redactUrl } from './sentry.shared'

Sentry.init({
  dsn: sentryDsn,
  enabled: Boolean(sentryDsn),
  environment: sentryEnvironment,
  tracesSampleRate: 0.1,
  sendDefaultPii: false,
  beforeSend(event) {
    if (event.request) {
      event.request.url = redactUrl(event.request.url)
      delete event.request.cookies
      delete event.request.query_string
    }
    return event
  },
})
