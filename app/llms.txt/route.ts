import { person } from '@/content/person'
import { projects } from '@/content/projects'
import { PAGES, absolute, projectInfo, type PageInfo } from '@/lib/seo/meta'
import { OFFERS } from '@/lib/seo/offers'

export const dynamic = 'force-static'

const link = ({ title, path, description }: PageInfo) => `- [${title}](${absolute(path)}): ${description}`

/** The site on one plain page in the llms.txt format. */
export function GET(): Response {
  const { home, ...rest } = PAGES
  const text = [
    `# ${person.name}`,
    `> ${person.summary}`,
    ...OFFERS.map(({ page, name, lead, includes }) => [`**${name}** (${absolute(PAGES[page].path)}): ${lead}`, '', ...includes.map((item) => `- ${item}`)].join('\n')),
    [
      '**Contact**',
      '',
      `- Based in: ${person.location}`,
      `- Book 15 minutes: ${person.booking} (the first call costs nothing)`,
      `- Email: ${person.email}`,
      `- GitHub: ${person.github}`,
      `- LinkedIn: ${person.linkedin}`,
    ].join('\n'),
    ['## Pages', '', ...[home, ...Object.values(rest)].map(link)].join('\n'),
    ['## Work', '', ...projects.map((project) => link(projectInfo(project)))].join('\n'),
  ].join('\n\n')
  return new Response(`${text}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
