/** Work taxonomy for the /work client chips. */
export type Category = 'diageo' | 'galaxy' | 'mesh' | 'thorium' | 'own' | 'products' | 'early'

/** Chapters of the scroll, in order. */
export type ChapterId = 'first-wood' | 'thorium' | 'galaxy' | 'diageo' | 'own' | 'open-source'

/** What a project proves, for the /work tag chips and the project page. */
export type Tag =
  | 'compliance'
  | 'accessibility'
  | 'ai'
  | 'motion'
  | 'commerce'
  | 'performance'
  | 'cms'
  | 'security'
  | 'design'

/** Page template: full case study, project story, or short entry. */
export type Tier = 'case' | 'story' | 'entry'

/** A link of record. */
export type ProjectLink = { label: string; href: string }

/** Encoded media for a project, from `tools/media`. */
export type Media =
  | { kind: 'clip'; w: number; h: number; clip: string; poster: string }
  | { kind: 'stills'; items: { w: number; h: number; src: string; small: string }[] }
  | { kind: 'none' }

/** A still in a case study or story gallery, with its alt text. */
export type Still = { w: number; h: number; src: string; small: string; alt: string }

/** Full case study: problem, optional constraints and labelled sections, what I did, result. */
export type CaseStudy = {
  problem: string
  constraints?: string
  sections?: { label: string; text: string }[]
  did: string[]
  result: string
}

/** Project story: the site, what I built, and highlights shown with media. */
export type Story = { site: string; built: string; highlights: string[] }

/** One numbered project, in scroll order. */
export type Project = {
  slug: string
  index: number
  name: string
  years: string
  start: number
  end: number
  role: string
  client: string | null
  label: string
  what: string
  record: string[]
  built: string[]
  stack: string[]
  links: ProjectLink[]
  category: Category
  chapter: ChapterId
  tags: Tag[]
  tier: Tier
  systems?: boolean
  study?: CaseStudy
  story?: Story
  media: Media
  gallery: Still[]
}

/** A chapter of the scroll: kicker, display title (" / " breaks the line), years and one line. */
export type Chapter = { id: ChapterId; kicker: string; title: string; years: string; line: string | null }

/** The fields the index overlay, the home and /work need on the client. */
export type ProjectEntry = Pick<
  Project,
  | 'slug'
  | 'index'
  | 'name'
  | 'years'
  | 'role'
  | 'label'
  | 'what'
  | 'stack'
  | 'category'
  | 'chapter'
  | 'tags'
  | 'tier'
  | 'media'
>

/** A filter chip on /work. */
export type Filter<T extends string> = { id: T; label: string }
