import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  devIndicators: false,
  turbopack: { root: import.meta.dirname },
  async redirects() {
    return [{ source: '/workflows', destination: '/ai-agents', permanent: true }]
  },
}

/** Standalone app configuration without v21's engine aliases. */
export default nextConfig
