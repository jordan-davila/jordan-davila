import type { MetadataRoute } from 'next'
import { person } from '@/content/person'
import { projects } from '@/content/projects'

export const dynamic = 'force-static'

/** Every route. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    '',
    '/work',
    '/websites',
    '/ai-agents',
    '/about',
    '/healthcare',
    '/contact',
    ...projects.map((p) => `/work/${p.slug}`),
  ]
  return pages.map((p) => ({ url: `${person.site}${p}` }))
}
