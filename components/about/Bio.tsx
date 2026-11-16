import { PageHead } from '@/components/page/PageHead'
import { Inscription } from '@/components/jp/Inscription'
import { InkPlate } from '@/components/Plate'
import { person } from '@/content/person'

/** The page title and the biographical paragraphs. */
export function Bio() {
  return (
    <>
      <PageHead heading="About" title="about" />
      <div className="about-bio grid-12">
      <div className="about-bio__text t-lead" data-page-reveal="" data-koi-avoid="">
        {person.bio.map((paragraph) => (
          <p key={paragraph} data-koi-avoid="">{paragraph}</p>
        ))}
      </div>
        <InkPlate plate="paint-portrait" className="about-bio__portrait" layer="under" reveal="enter" alt="Ink portrait of Jordan Davila" />
        <Inscription className="about-bio__ja" plate="long-bio2" cell={21} />
      </div>
    </>
  )
}
