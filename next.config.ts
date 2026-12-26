import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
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
