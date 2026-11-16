import type { MetadataRoute } from 'next'
import { person } from '@/content/person'

export const dynamic = 'force-static'

/** Disallows crawling unless the build sets INDEX=1. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.INDEX !== '1') return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${person.site}/sitemap.xml` }
}
