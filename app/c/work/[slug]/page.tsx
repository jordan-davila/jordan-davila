import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProjectFolio } from '@/components/body-c/ProjectFolio'
import { getProject } from '@/content/projects'

type Props = { params: Promise<{ slug: string }> }

const SLUGS = ['zacapa-rum', 'galaxy-gravity']

/** Only the two compared projects exist under this version. */
export const dynamicParams = false

/** The two project routes of body version C. */
export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }))
}

/** Project metadata from the content, as the source page. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug)
  if (!project) notFound()
  return { title: project.name, description: project.what }
}

/** A project page, body version C. */
export default async function ProjectPageC({ params }: Props) {
  const { slug } = await params
  const project = SLUGS.includes(slug) ? getProject(slug) : undefined
  if (!project) notFound()
  return <ProjectFolio project={project} />
}
