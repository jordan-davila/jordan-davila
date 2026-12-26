import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Project } from '@/components/body-a/Project'
import { getProject, projects } from '@/content/projects'
import { JsonLd } from '@/lib/seo/JsonLd'
import { projectMeta } from '@/lib/seo/meta'

type Props = { params: Promise<{ slug: string }> }

/** Unknown slugs return a 404 instead of rendering on demand. */
export const dynamicParams = false

/** Every project route is generated at build time. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

/** Project metadata comes directly from the content. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug)
  if (!project) notFound()
  return projectMeta(project)
}

/** One project page, the same template for all three tiers. */
export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug)
  if (!project) notFound()
  return <><JsonLd project={project} /><Project project={project} /></>
}
