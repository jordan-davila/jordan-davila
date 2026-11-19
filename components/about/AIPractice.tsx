import { Leaf } from '@/components/leaf/Leaf'
import { LeafArt } from '@/components/leaf/LeafArt'
import { LeafKoi } from '@/components/leaf/LeafKoi'
import { LeafMark } from '@/components/leaf/LeafMark'
import { Lines } from '@/components/leaf/Lines'
import { KOI_PATHS } from '@/components/page/paths'
import { aiPractice } from '@/content/record'

/** The account of daily AI practice: its first sentence as the statement, the rest under it, over the mountain. */
export function AIPractice() {
  const cut = aiPractice.indexOf('. ') + 1
  return (
    <Leaf id="ai-practice" kind="statement" className="leaf--ai">
      <LeafArt plate="leaf-mountain" anchor="br" flip="x" width={760} phone={330} />
      <LeafMark id="ai-practice" title="How I work with AI" number={7} />
      <Lines className="leaf__statement">{aiPractice.slice(0, cut)}</Lines>
      <Lines className="leaf__lead">{aiPractice.slice(cut + 1)}</Lines>
      <LeafKoi spots={KOI_PATHS.about.ai} rest={{ x: 40, y: 80, phone: [24, 96] }} />
    </Leaf>
  )
}
