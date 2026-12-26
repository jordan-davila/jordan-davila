import { person } from '@/content/person'
import { projects } from '@/content/projects'
import { checks, skills } from '@/content/record'
import type { Project } from '@/content/types'
import { PAGES, absolute, projectInfo, type PageInfo, type PageKey } from './meta'
import { previewOf } from './previews'

type Node = Record<string, unknown>
type Props = { page: PageKey; project?: never } | { project: Project; page?: never }

const PERSON = { '@id': `${person.site}/#person` }
const WEBSITE = { '@id': `${person.site}/#website` }
const [locality] = person.location.split(', ')

const idOf = (path: string, name: string) => ({ '@id': `${person.site}${path}#${name}` })
const image = (id: string) => {
  const preview = previewOf(id)
  return preview ? { image: absolute(preview.url) } : null
}

const personNode: Node = {
  '@type': 'Person',
  ...PERSON,
  name: person.name,
  jobTitle: person.title,
  description: person.summary,
  url: person.site,
  image: absolute('/og/jordan-davila.jpg'),
  email: `mailto:${person.email}`,
  address: { '@type': 'PostalAddress', addressLocality: locality, addressRegion: 'NJ', addressCountry: 'US' },
  sameAs: [person.github, person.linkedin],
  knowsAbout: [
    'Websites for small businesses',
    'AI agents',
    ...checks.map((check) => check.area),
    ...skills.filter(({ group }) => group === 'Frontend' || group === 'Commerce' || group === 'CMS').flatMap(({ items }) => items.map((item) => item.replace(/ \(.*\)$/, ''))),
  ],
}

const siteNode: Node = {
  '@type': 'WebSite',
  ...WEBSITE,
  name: person.name,
  url: person.site,
  description: person.summary,
  inLanguage: 'en',
  publisher: PERSON,
}

const PAGE_TYPES: Partial<Record<PageKey, string>> = { about: 'ProfilePage', contact: 'ContactPage', work: 'CollectionPage' }

const SERVICES: Partial<Record<PageKey, { name: string; serviceType: string }>> = {
  sites: { name: PAGES.sites.title, serviceType: 'Website development' },
  'ai-agents': { name: PAGES['ai-agents'].title, serviceType: 'AI agent development' },
}

function trail(info: PageInfo): PageInfo[] {
  return [...(info.parent ? trail(PAGES[info.parent]) : info.path === '/' ? [] : [PAGES.home]), info]
}

function breadcrumb(info: PageInfo): Node {
  return {
    '@type': 'BreadcrumbList',
    ...idOf(info.path, 'breadcrumb'),
    itemListElement: trail(info).map(({ name, path }, i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(path) })),
  }
}

function pageNode(info: PageInfo, id: string, type: string, extra: Node): Node {
  const url = absolute(info.path)
  return {
    '@type': type,
    ...idOf(info.path, 'page'),
    url,
    name: info.title,
    description: info.description,
    inLanguage: 'en',
    isPartOf: WEBSITE,
    ...image(id),
    ...(info.path === '/' ? null : { breadcrumb: idOf(info.path, 'breadcrumb') }),
    ...extra,
  }
}

function pageGraph(key: PageKey): Node[] {
  const info = PAGES[key]
  const url = absolute(info.path)
  const offer = SERVICES[key]
  const service = idOf(info.path, 'service')
  const list = idOf(info.path, 'list')
  const extra: Node =
    key === 'about' ? { mainEntity: PERSON } : key === 'work' ? { mainEntity: list } : offer ? { mainEntity: service } : key === 'home' || key === 'contact' ? { about: PERSON } : {}
  const nodes = [pageNode(info, key, PAGE_TYPES[key] ?? 'WebPage', extra)]
  if (offer) {
    nodes.push({
      '@type': 'Service',
      ...service,
      ...offer,
      description: info.description,
      url,
      provider: PERSON,
      audience: { '@type': 'BusinessAudience', audienceType: 'Small businesses' },
      ...(key === 'sites' ? { subjectOf: { '@type': 'WebPage', ...idOf(PAGES.check.path, 'page'), url: absolute(PAGES.check.path), name: PAGES.check.title } } : null),
    })
  }
  if (key === 'work') {
    nodes.push({
      '@type': 'ItemList',
      ...list,
      numberOfItems: projects.length,
      itemListElement: projects.map(({ name, slug }, i) => ({ '@type': 'ListItem', position: i + 1, name, url: absolute(`/work/${slug}`) })),
    })
  }
  return nodes
}

function projectGraph(project: Project): Node[] {
  const info = projectInfo(project)
  const url = absolute(info.path)
  const work = idOf(info.path, 'project')
  return [
    pageNode(info, project.slug, 'WebPage', { mainEntity: work }),
    {
      '@type': 'CreativeWork',
      ...work,
      name: project.name,
      description: project.what,
      url,
      creator: PERSON,
      temporalCoverage: project.start === project.end ? String(project.start) : `${project.start}/${project.end}`,
      ...(project.stack.length ? { keywords: project.stack } : null),
      ...image(project.slug),
      isPartOf: WEBSITE,
    },
  ]
}

/** The structured data of a page or a project as one JSON-LD graph. */
export function JsonLd({ page, project }: Props) {
  const info = project ? projectInfo(project) : PAGES[page]
  const graph = [personNode, siteNode, ...(project ? projectGraph(project) : pageGraph(page)), ...(info.path === '/' ? [] : [breadcrumb(info)])]
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
