import type { MetadataRoute } from 'next'
import { person } from '@/content/person'

/** The web app manifest: the name, the paper colour and the icons. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: person.name,
    short_name: person.name,
    description: person.summary,
    start_url: '/',
    display: 'browser',
    background_color: '#fafafa',
    theme_color: '#f7f7f5',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  }
}
