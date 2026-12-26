import type { Metadata } from 'next'
import { person } from '@/content/person'
import { projects } from '@/content/projects'
import type { Project } from '@/content/types'
import { previewOf } from './previews'

/** Every page with its own metadata. */
export type PageKey = 'home' | 'work' | 'sites' | 'check' | 'ai-agents' | 'about' | 'contact' | 'healthcare' | 'privacy'

/** What a page says about itself: `absolute` titles skip the site name, `name` is its breadcrumb, `modified` the day its content last changed. */
export type PageInfo = { path: string; name: string; title: string; absolute?: boolean; description: string; modified: string; parent?: PageKey }

/** Every page below the projects, in the order of the sitemap. */
export const PAGES: Record<PageKey, PageInfo> = {
  home: {
    path: '/',
    name: 'Home',
    title: `${person.name} · ${person.title} · Websites and AI agents`,
    absolute: true,
    description: person.summary,
    modified: '2026-12-26',
  },
  sites: {
    path: '/sites',
    name: 'Sites',
    title: 'Websites for small businesses',
    description:
      'I build websites that AI assistants can read, with accessibility, consent and your trade’s legal details checked before launch. Elizabeth, NJ.',
    modified: '2026-12-26',
  },
  check: {
    path: '/sites/check',
    name: 'Sample check',
    parent: 'sites',
    title: 'A sample website check',
    description:
      'I ran the check I give small businesses on my own site: what it found in speed, search, accessibility and security, what I changed, and five checks you can do yourself.',
    modified: '2026-12-26',
  },
  'ai-agents': {
    path: '/ai-agents',
    name: 'AI agents',
    title: 'AI agents for small businesses',
    description:
      'Starting from a week of your business’s real work, I build AI agents that draft replies and quotes and check invoices for your approval. Elizabeth, NJ.',
    modified: '2026-12-26',
  },
  work: {
    path: '/work',
    name: 'Work',
    title: `Work: ${projects.length} sites, systems and products`,
    description: `${projects.length} projects: sites built at Thorium Digital for Diageo and Galaxy Digital, sites for my own clients, and the AI systems I run.`,
    modified: '2026-12-26',
  },
  about: {
    path: '/about',
    name: 'About',
    title: 'About Jordan Davila, agentic engineer in New Jersey',
    absolute: true,
    description: 'Jordan Davila, agentic engineer in Elizabeth, New Jersey: experience, highlights, skills and certifications.',
    modified: '2026-12-26',
  },
  healthcare: {
    path: '/healthcare',
    name: 'Healthcare',
    title: 'Website privacy and accessibility fixes for medical groups',
    absolute: true,
    description:
      'I fix privacy and accessibility problems on medical groups’ websites, such as booking pages whose addresses reach ad platforms. The first check is free.',
    modified: '2026-12-26',
  },
  contact: {
    path: '/contact',
    name: 'Contact',
    title: 'Contact: book 15 minutes',
    description: `Book 15 minutes about a site or an AI agent for your business. The first call costs nothing. Or email ${person.email}.`,
    modified: '2026-12-26',
  },
  privacy: {
    path: '/privacy',
    name: 'Privacy',
    title: 'Privacy',
    description: 'What this site keeps: no cookies, no analytics, no ad tags. What happens when you book a call or send an email.',
    modified: '2026-12-26',
  },
}

/** The day the project pages last changed. */
export const PROJECTS_MODIFIED = '2026-12-26'

const AGENCY: readonly Project['category'][] = ['diageo', 'galaxy', 'mesh', 'thorium']

/** The full address of a path, without a trailing slash on the home. */
export function absolute(path: string): string {
  return path === '/' ? person.site : `${person.site}${path}`
}

/** What a project page says about itself: client work ends with the role and the years, and names the agency when it was done there. */
export function projectInfo(project: Project): PageInfo {
  const agency = AGENCY.includes(project.category) && !project.role.includes('Thorium Digital')
  const credit = project.client ? ` ${project.role}${agency ? ' at Thorium Digital' : ''}, ${project.years}.` : ''
  return {
    path: `/work/${project.slug}`,
    name: project.name,
    parent: 'work',
    title: `${project.name}: ${project.label}`,
    description: `${project.what}${credit}`,
    modified: PROJECTS_MODIFIED,
  }
}

function build({ path, title, absolute: alone, description }: PageInfo, id: string): Metadata {
  const image = previewOf(id)
  const images = image ? [image] : undefined
  return {
    title: alone ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: person.name, locale: 'en_US', url: path, title, description, images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}

/** The full metadata of a page. */
export function pageMeta(key: PageKey): Metadata {
  return build(PAGES[key], key)
}

/** The full metadata of a project page. */
export function projectMeta(project: Project): Metadata {
  return build(projectInfo(project), project.slug)
}
