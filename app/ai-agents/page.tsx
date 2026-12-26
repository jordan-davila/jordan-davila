import { InkPlate } from '@/components/Plate'
import { Approval } from '@/components/body-a/Approval'
import { Chapter, Facts, Rise } from '@/components/body-a/Chapter'
import { ChapterIndex } from '@/components/body-a/ChapterIndex'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { PAGE_CROPS, cropFocusY } from '@/components/body-a/crops'
import { PAINTED } from '@/components/page/paintings'
import { BookButton } from '@/components/ui/BookButton'
import { person } from '@/content/person'
import { JsonLd } from '@/lib/seo/JsonLd'
import { pageMeta } from '@/lib/seo/meta'

/** AI agents metadata. */
export const metadata = pageMeta('ai-agents')

const USES = [
  ['New email', 'Your inbox, turned into job requests and drafts.'],
  ['Missed calls', 'Missed callers hear back while you’re still on the job.'],
  ['Quotes', 'Drafted from your visit notes and price list, ready by morning.'],
  ['Invoices', 'Work done but not quoted, and parts not on the invoice, flagged before it goes out.'],
  ['The morning briefing', 'Today’s jobs, what came in overnight and who still owes you.'],
] as const
const MARKS = [
  ['The agent does it', 'Your morning briefing'],
  ['The agent drafts it, you approve', 'Invoices, checked against the job notes', <Approval key="approval" />],
  ['It stays with you', 'The diagnosis, and pricing a kind of job you haven’t done before'],
] as const
const CONTROL = [
  'It gets only the connections its task needs, usually your email, calendar and job or accounting software.',
  'It runs in one of two places, both in your business’s name: in the cloud, or on your business’s own computer, server or AI subscription, whether that’s Claude, ChatGPT or another.',
]
const METHOD = [
  { title: 'A first call', text: 'You tell me where your week goes and what slips through. It takes fifteen minutes and costs nothing.' },
  {
    title: 'A week of your work, recorded',
    text: 'Whoever does most of your office work records the tasks that repeat for one normal week, with their written OK. Calls and payment screens are never recorded.',
  },
  { title: 'The ranked list', text: 'Every task that repeats, ranked by whether handing it over makes money, saves time or improves quality.' },
  { title: 'The first agent', text: 'I build the top task first, in your accounts, and test it on real cases from your week before it runs on its own.' },
  { title: 'Kept running', text: 'Your proposal names one number, such as hours a week or money found. For a monthly fee I fix what breaks and send you that number each month.' },
]
const COSTS = [
  ['Setup', 'a one-time fee, agreed in writing. It covers the week, the ranked list and the first agent.'],
  ['Upkeep', 'a monthly fee. The term is in your proposal, before you sign.'],
  ['Running costs', 'software, hosting, AI usage and any texting fees, in your business’s name and billed by each provider'],
  ['You own', 'the accounts, the logins, the rules it follows and the written guide'],
  ['If you stop', 'you keep all of it, and I remove my access'],
] as const
const QUESTIONS = [
  [
    'My software already has AI. Why would I need you?',
    'Maybe you don’t. If your job software, accounting software or phone system already does the task, I’ll show you the setting. I build for the work that falls between your tools, like the emailed request that has to become a job or the supplier bill that belongs on an invoice.',
  ],
  [
    'Can’t I just use ChatGPT or Claude myself?',
    'For some tasks, yes, and I’ll tell you which ones on the call. The hard part is picking the task worth handing over, and that’s what the week is for. Then I test the agent on your real cases and look after it when those tools change.',
  ],
  [
    'Who sees my customers’ information, and is it used to train AI?',
    'Your business, the AI providers whose tools the agent uses, and me through my own login. I set it up on business plans and show you where to check the training setting. I don’t build agents that handle patient health information.',
  ],
  [
    'Can it text my customers?',
    'If your phone system can send texts, yes. Every reply starts as a draft for your yes, except the missed-call text you approve once. Once you’ve approved the same kind of reply many times without changing it, like your opening hours, you can let that kind go out on its own, in the words you approved. Anything about money or bad news always waits for your yes.',
  ],
  [
    'Who do you work with, and where?',
    'Small businesses. I’m in Elizabeth, New Jersey, but the week and the list are set up on a video call, so you don’t have to be nearby. You talk to the person who builds the agent.',
  ],
  [
    'Who else have you built this for?',
    'You’d be one of the first businesses I build agents for. My own work runs on them every day. The first results will go on this page, with the client’s permission.',
  ],
] as const
const CHAPTERS = [
  { id: 'agents-what', title: 'What it does' },
  { id: 'agents-charge', title: 'You stay in charge' },
  { id: 'agents-work', title: 'How I work' },
  { id: 'agents-cost', title: 'What it costs' },
  { id: 'agents-questions', title: 'Questions' },
  { id: 'agents-book', title: 'Book 15 minutes' },
]

/** AI agents: the cairn by the river rising out of the banner, the offer on paper under it, then six centred chapters that close on the large Book button. */
export default function AiAgentsPage() {
  const art = PAINTED.agents
  const crop = PAGE_CROPS.agents
  return (
    <article className="page inner-page body-a a-page a-page--study">
      <Entrances />
      <Hero
        far={art.far}
        near={art.near}
        focus={[crop.at[0], cropFocusY(crop)]}
        farFocus={[0.5, 0.45]}
        crop={crop}
        centerpiece
        sun={art.sun}
        sunPhone={art.sunPhone}
        sunAt={[77, 20]}
        mark={<InkPlate plate="title-workflows" reveal="load" delay={0.6} duration={1.2} />}
        title="AI agents for the work your business repeats."
        sentence
        acts="row" lines={{ mark: 3, title: 2, lead: 3 }}
        lead={
          <p>
            I go through a week of your business’s real work, rank the tasks by what they cost you, and build an agent for the top one
            first. It runs in accounts your business owns.
          </p>
        }
        koi={{ from: [22, 36], to: [80, 80], heading: 20, sizePhone: 24, tall: [[77, 11], [86, 97]] }}
      >
        <div className="a-actions">
          <BookButton />
          <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
        </div>
      </Hero>
      <div className="a-body">
        <ChapterIndex items={CHAPTERS} />

        <Chapter id="agents-what" title="What it does" number={1}>
          <Rise as="p" className="a-statement">An agent doesn’t wait for a question. It sees the work come in and starts on it.</Rise>
          <Facts items={[...USES]} />
          <Rise as="p" className="a-note">Which to build first depends on what your week shows.</Rise>
        </Chapter>

        <Chapter id="agents-charge" title="You stay in charge" number={2}>
          <Rise as="p" className="a-statement">Nothing moves money without your yes, and no customer gets words you haven’t approved.</Rise>
          <Facts items={[...MARKS]} />
          <Rise className="a-copy">{CONTROL.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</Rise>
        </Chapter>

        <Chapter id="agents-work" title="How I work" number={3}>
          <Rise as="p" className="a-statement">I see how your work is really done before I build anything.</Rise>
          <Rise as="ol" className="a-rows a-rows--named">
            {METHOD.map((row) => (
              <li key={row.title}>
                <h3 className="a-rows__name">{row.title}</h3>
                <p className="a-rows__text">{row.text}</p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="agents-cost" title="What it costs" number={4}>
          <Rise as="p" className="a-statement">Two fees go to me. Everything else your business pays the providers directly, at their prices.</Rise>
          <Facts items={[...COSTS]} />
        </Chapter>

        <Chapter id="agents-questions" title="Questions" number={5}>
          <Rise className="a-faq">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} className="a-faq__item">
                <summary className="a-faq__question">
                  <span className="a-faq__text">{question}</span>
                  <span className="a-faq__sign" aria-hidden="true" />
                </summary>
                <p className="a-faq__answer">{answer}</p>
              </details>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="agents-book" title="Book 15 minutes" number={6} accent>
          <Rise as="p" className="a-statement">What’s the task that eats your evenings?</Rise>
          <Rise className="a-actions a-actions--close">
            <BookButton large />
          </Rise>
        </Chapter>
      </div>
      <JsonLd page="ai-agents" />
    </article>
  )
}
