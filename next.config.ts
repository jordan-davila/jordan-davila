import type { NextConfig } from 'next'

const PRODUCTION = process.env.NODE_ENV === 'production'
const PREVIEW = process.env.VERCEL_ENV === 'preview'

const POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const SECURITY = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  ...(PRODUCTION && !PREVIEW ? [{ key: 'Content-Security-Policy', value: POLICY }] : []),
]

const caching = (value: string) => [{ key: 'Cache-Control', value }]
const DAY = caching('public, max-age=86400, stale-while-revalidate=604800')
const YEAR = caching('public, max-age=31536000, immutable')

const nextConfig: NextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY },
      ...(PRODUCTION
        ? [
            ...['/ink', '/art', '/media', '/og'].map((folder) => ({ source: `${folder}/:path*`, headers: DAY })),
            // Only addresses with a content hash may be kept for a year.
            { source: '/ink/:path*', has: [{ type: 'query' as const, key: 'v' }], headers: YEAR },
          ]
        : []),
    ]
  },
  async redirects() {
    return [
      { source: '/workflows', destination: '/ai-agents', permanent: true },
      { source: '/websites', destination: '/sites', permanent: true },
      { source: '/audits', destination: '/sites', permanent: true },
      { source: '/resume/:path*', destination: '/about', permanent: true },
      { source: '/projects/blocky-skies', destination: '/work/unity-games', permanent: true },
      { source: '/projects/even-monkeys-count', destination: '/work/unity-games', permanent: true },
      { source: '/projects/saludolatino', destination: '/work', permanent: true },
      { source: '/projects/xycc-lms', destination: '/work', permanent: true },
      { source: '/projects/reward-me', destination: '/work', permanent: true },
      { source: '/projects/:slug', destination: '/work/:slug', permanent: true },
    ]
  },
}

/** Standalone app configuration without v21's engine aliases. */
export default nextConfig
