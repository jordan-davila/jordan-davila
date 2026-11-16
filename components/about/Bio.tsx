import { PageHead } from '@/components/page/PageHead'
import { Inscription } from '@/components/jp/Inscription'
import { person } from '@/content/person'

/** The page title and the biographical paragraphs. */
export function Bio() {
  return (
    <>
      <PageHead heading="About" title="about" />
      <div className="about-bio grid-12">
      <div className="about-bio__text t-lead" data-page-reveal="">
        {person.bio.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
        <Inscription className="about-bio__ja" plate="long-bio2" cell={21} />
      </div>
    </>
  )
}
