import type { MetadataRoute } from 'next'
import { projects } from '@/content/projects'
import { PAGES, absolute, projectInfo } from '@/lib/seo/meta'
import { previewOf } from '@/lib/seo/previews'

export const dynamic = 'force-static'

/** Every route with the day its content last changed and its preview image. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries = [
    ...Object.entries(PAGES).map(([id, info]) => ({ id, info })),
    ...projects.map((project) => ({ id: project.slug, info: projectInfo(project) })),
  ]
  return entries.map(({ id, info }) => {
    const image = previewOf(id)
    return { url: absolute(info.path), lastModified: info.modified, ...(image ? { images: [absolute(image.url)] } : null) }
  })
}
