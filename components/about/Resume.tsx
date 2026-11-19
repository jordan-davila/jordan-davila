import { InkPlate } from '@/components/Plate'
import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { Rule } from '@/components/leaf/Rule'
import { KOI_PATHS } from '@/components/page/paths'
import { person } from '@/content/person'

/** The self-hosted résumé download as the closing seal leaf, the boat at its foot. */
export function Resume() {
  return (
    <Leaf kind="seal" side="centre" className="leaf--resume">
      <LeafArt plate="leaf-boat" anchor="bl" width={620} phone={300} />
      <Rule />
      <p className="leaf__seal-line" data-koi-avoid="">
        <a className="seal-link" href={person.resume}>
          <span className="lines__line"><span className="lines__inner">Download résumé</span></span>
          <svg className="seal-link__arrow" viewBox="0 0 10 44" aria-hidden="true" data-leaf-rise=""><path d="M5 0v43M1 38.5l4 4.5 4-4.5" vectorEffect="non-scaling-stroke" /></svg>
        </a>
      </p>
      <InkPlate plate="stamp-seal" className="leaf__stamp" layer="over" reveal="enter" window={[0.86, 0.6]} tone="vermilion" rotate={-4} />
      <LeafKoi spots={KOI_PATHS.about.resume} rest={{ x: 76, y: 56, phone: [70, 86], sizePhone: 26 }} />
    </Leaf>
  )
}
