const { withSentryConfig } = require('@sentry/nextjs')

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['pg'],
    instrumentationHook: true,
  },
  // Pages removed when MCSA dropped certification, paid membership and the
  // Claim Package Builder (Content Plan, Dec 2026). Old links land somewhere useful.
  async redirects() {
    return [
      { source: '/membership/:path*', destination: '/training', permanent: false },
      { source: '/accreditation/:path*', destination: '/training', permanent: false },
      { source: '/founding/:path*', destination: '/', permanent: false },
      { source: '/dashboard/certifications', destination: '/dashboard', permanent: false },
      { source: '/tools/:path*', destination: '/dashboard', permanent: false },
      { source: '/training/mcsa-201-cmca-certification', destination: '/training', permanent: false },
    ]
  },
}

module.exports = withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  // Source maps upload only when SENTRY_AUTH_TOKEN is set (e.g. on Vercel).
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  disableLogger: true,
  telemetry: false,
})
