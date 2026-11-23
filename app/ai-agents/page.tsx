import type { Metadata } from 'next'
import { InkPlate } from '@/components/Plate'
import { Chapter, Facts, Rise } from '@/components/body-a/Chapter'
import { ChapterIndex } from '@/components/body-a/ChapterIndex'
import { Entrances } from '@/components/body-a/Entrances'
import { Hero } from '@/components/body-a/Hero'
import { ArrowLink } from '@/components/ui/ArrowLink'
import { BookButton } from '@/components/ui/BookButton'
import { Dot } from '@/components/ui/Dot'
import { person } from '@/content/person'

/** AI agents metadata. */
export const metadata: Metadata = {
  alternates: { canonical: '/ai-agents' },
  title: 'AI agents for small businesses',
  description:
    "Starting from a week of your business's real work, I build AI agents that draft replies and quotes and check invoices for your approval. Elizabeth, NJ.",
}

const MARKS = [
  ['The agent does it', 'Your morning briefing'],
  ['The agent drafts it, you approve', 'Invoices, checked against the job notes'],
  ['It stays with you', "The diagnosis, and pricing a kind of job you haven't done before"],
] as const
const EXAMPLE = [
  { label: '01 · Job done', title: 'You mark the job finished.', text: 'On its next run, the agent picks it up in your job software without being asked.' },
  { label: '02 · Compared', title: 'It reads what was actually done.', text: 'It sets the job notes beside the quote and your price list.' },
  { label: '03 · Flagged', title: 'You get a short list.', text: 'Work done but not quoted, and parts not on the invoice, each with the note it came from. Anything without a price is marked.' },
  { label: '04 · Your yes', title: 'You add what belongs and send it.', text: 'The agent changes nothing itself. The invoice goes out from your software, with the extra work on it.' },
]
const USES = [
  {
    name: 'New email',
    text: 'Each new email is sorted. A request for work lands on your list with the details filled in, and a question gets a reply drafted for you to send.',
    outcome: 'Your inbox, turned into job requests and drafts.',
  },
  {
    name: 'Missed calls',
    text: 'If your phone system can text back a missed call, I set it up in words you approve once, and the agent puts each reply on your list.',
    outcome: "Missed callers hear back while you're still on the job.",
  },
  {
    name: 'Quotes from visit notes',
    text: 'After a visit, you send the agent your notes, and it drafts the quote from them and your price list. You check it and send it.',
    outcome: 'Quotes ready by morning, not written at night.',
  },
  {
    name: 'The morning briefing',
    text: "Each morning, one message from your email, calendar, job software and books: today's jobs, what came in overnight and who still owes you.",
    outcome: 'Your day, before the first job.',
  },
]
const CONTROL = [
  'It gets only the connections its task needs, usually your email, calendar and job or accounting software.',
  'It will get some things wrong, and an email can be written to trick it. So wherever a mistake would cost you, it drafts and you approve. Decisions about people stay with you.',
  "It runs in one of two places, both in your business's name: in the cloud, or on your business's own computer, server or Claude account. In the cloud and in a Claude account, scheduled tasks keep running while your computers are off. On a computer or server, it runs while that machine is on.",
]
const METHOD = [
  { title: 'A first call', text: 'You tell me where your week goes and what slips through. It takes fifteen minutes and costs nothing.' },
  {
    title: 'A week of your work, recorded',
    text: "For one normal week, whoever does most of your office work records short clips of the tasks that repeat, with their written OK, and says what they're doing. Calls and payment screens are never recorded, and the clips are deleted once the list is done. I count how often each task came up from your email, calendar and job software.",
  },
  {
    title: 'The ranked list',
    text: 'You get every task that repeats, with how often it comes up and how long it takes, ranked by whether handing it over makes money, saves time or improves quality. Each gets its mark.',
  },
  { title: 'The first agent', text: 'I build the top task first, in your accounts, and test it on real cases from your week before it runs on its own.' },
  { title: 'The number', text: 'Your proposal names one number, such as hours a week or money found, and I measure it again after the agent goes live.' },
  { title: 'Kept running', text: 'For a monthly fee I fix what breaks and send you its number each month. The next task on your list is quoted on its own.' },
]
const COSTS = [
  ['Setup', 'a one-time fee'],
  ['Upkeep', 'a monthly fee. The term is in your proposal, before you sign.'],
  ['Running costs', "software, hosting, AI usage and any texting fees, in your business's name and billed by each provider. The proposal estimates them."],
] as const
const TERMS = [
  ['You own', 'the accounts, the logins, the rules it follows and the written guide'],
  ['If it breaks', 'the written guide shows how to switch it off, and I fix what breaks as part of upkeep.'],
  ['If you stop', 'you keep the accounts, the rules and the written guide, and I remove my access.'],
] as const
const QUESTIONS = [
  [
    'My software already has AI. Why would I need you?',
    "Maybe you don't. If your job software, accounting software or phone system already does the task, I'll show you the setting. I build for the work that falls between your tools, like the emailed request that has to become a job or the supplier bill that belongs on an invoice.",
  ],
  [
    "Can't I just use ChatGPT or Claude myself?",
    "For some tasks, yes, and I'll tell you which ones on the call. The hard part is picking the task worth handing over, and that's what the week is for. Then I test the agent on your real cases and look after it when those tools change.",
  ],
  [
    'Will it work with the software I already use?',
    "Often it can connect directly: email, calendars and accounting software usually can, and some job software now does too. Where yours has no direct connection, I'll tell you on the call, because an agent that clicks through screens breaks more often.",
  ],
  [
    'Will my staff be recorded?',
    "Only whoever agrees in writing to record, and only while they do the tasks that repeat. Calls, passwords, payment and payroll screens and anything you mark private stay out. The clips stay in your business's own storage, I review them there, and they're deleted once the list is done. If you already know the task, a walkthrough of it is enough.",
  ],
  [
    "Who sees my customers' information, and is it used to train AI?",
    "Your business, the AI providers whose tools the agent uses, and me through my own login. I set it up on business plans and show you where to check the training setting. I don't build agents that handle patient health information.",
  ],
  ['Will it remember how I like things done?', "Yes. It follows a plain document of your rules, kept in your business's account, which you can read and change."],
  ['Can it text my customers?', 'Only if your phone system can send the reply to a missed call, in words you approved once. Everything else waits for your yes.'],
  [
    'How much does it cost?',
    'There are two fees, a setup fee and a monthly upkeep fee, and your business pays the software and AI usage straight to the providers. Each fee is agreed in writing before the work starts.',
  ],
  ["How long until it's working?", 'Your proposal gives you a start date and a go-live date before you commit.'],
  [
    'Who else have you built this for?',
    "You'd be one of the first businesses I build agents for. My own work runs on them every day. The first results will go on this page, with the client's permission.",
  ],
  ['Where are you based? Do you come to my shop?', "I'm in Elizabeth, New Jersey. The week and the list are set up on a video call."],
] as const
const CHAPTERS = [
  { id: 'agents-what', title: 'What an agent is' },
  { id: 'agents-example', title: 'An example' },
  { id: 'agents-start', title: 'Where to start' },
  { id: 'agents-charge', title: 'You stay in charge' },
  { id: 'agents-work', title: 'How I work' },
  { id: 'agents-run', title: 'What I run' },
  { id: 'agents-cost', title: 'What it costs' },
  { id: 'agents-terms', title: 'Terms' },
  { id: 'agents-questions', title: 'Questions' },
  { id: 'agents-book', title: 'Book 15 minutes' },
]

/** AI agents: the cairn alone on top, the offer and its marks card on paper under it, ten centred chapters, and the line to Websites before the close. */
export default function AiAgentsPage() {
  return (
    <article className="page inner-page body-a a-page a-page--study">
      <Entrances />
      <Hero
        far="paint-ridge-far"
        near="paint-stones"
        focus={[0.5, 0.5]}
        farFocus={[0.5, 0.3]}
        sun={[0.66, 0.16]}
        sunPhone={[0.7, 0.14]}
        sunAt={[64, 18]}
        portrait
        mark={<InkPlate plate="title-workflows" reveal="load" delay={0.6} duration={1.2} />}
        label={<><Dot />AI agents</>}
        title="AI agents for the work your business repeats."
        sentence
        lead={
          <p>
            I go through a week of your business&apos;s real work, rank the tasks by what they cost you, and build an agent for the top one
            first. It runs in accounts your business owns. Nothing moves money without your yes, and no customer gets words you haven&apos;t
            approved.
          </p>
        }
        koi={{ from: [22, 36], to: [80, 80], heading: 20 }}
      >
        <div className="a-actions">
          <BookButton />
          <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
        </div>
        <figure className="a-card" data-a-rise="">
          <figcaption className="a-card__label">How each task is marked · an example</figcaption>
          <dl className="a-card__rows">
            {MARKS.map(([mark, example]) => (
              <div key={mark} className="a-card__row">
                <dt>{mark}</dt>
                <dd>{example}</dd>
              </div>
            ))}
          </dl>
          <p className="a-card__line">Every task from your week gets one of these marks before anything is built.</p>
        </figure>
      </Hero>
      <div className="a-body">
        <ChapterIndex items={CHAPTERS} />

        <Chapter id="agents-what" title="What an agent is" number={1}>
          <Rise as="p" className="a-statement">An agent doesn&apos;t wait for a question. It sees the work come in and starts on it.</Rise>
          <Rise className="a-copy">
            <p>
              I&apos;m Jordan Davila, an AI engineer in Elizabeth, New Jersey. I build the agent, test it on your real work and look after it.
              Your part is showing me a normal week and saying yes or no to what it drafts.
            </p>
          </Rise>
        </Chapter>

        <Chapter id="agents-example" title="An example" number={2}>
          <Rise as="p" className="a-statement">Extra work and extra parts are easy to leave off the invoice.</Rise>
          <Rise as="p" className="a-note">An example, not a client.</Rise>
          <Rise as="ol" className="a-entries">
            {EXAMPLE.map((step) => (
              <li key={step.label} className="a-entry">
                <p className="a-entry__id">{step.label}</p>
                <h3 className="a-entry__name">{step.title}</h3>
                <p className="a-entry__text">{step.text}</p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="agents-start" title="Where to start" number={3}>
          <Rise as="p" className="a-statement">Which of these to build first depends on what your week shows.</Rise>
          <Rise as="ol" className="a-entries a-entries--counted">
            {USES.map((use) => (
              <li key={use.name} className="a-entry">
                <h3 className="a-entry__name">{use.name}</h3>
                <p className="a-entry__text">{use.text}</p>
                <p className="a-entry__outcome">{use.outcome}</p>
              </li>
            ))}
          </Rise>
        </Chapter>

        <Chapter id="agents-charge" title="You stay in charge" number={4}>
          <Rise as="p" className="a-statement">Nothing moves money without your yes, and no customer gets words you haven&apos;t approved.</Rise>
          <Rise className="a-copy">{CONTROL.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</Rise>
        </Chapter>

        <Chapter id="agents-work" title="How I work" number={5}>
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

        <Chapter id="agents-run" title="What I run" number={6}>
          <Rise as="p" className="a-statement">I run my own work the way I&apos;d set up a client&apos;s.</Rise>
          <Rise className="a-copy">
            <p>
              My agents read one shared set of plain notes before they start a task and write back what they did. Each morning they give me a
              summary of what came in and what is due.
            </p>
          </Rise>
          <Rise className="a-out">
            <ArrowLink href="/work?filter=systems">All AI and systems work</ArrowLink>
          </Rise>
        </Chapter>

        <Chapter id="agents-cost" title="What it costs" number={7}>
          <Rise as="p" className="a-statement">Two fees go to me. Everything else your business pays the providers directly, at their prices.</Rise>
          <Rise className="a-copy">
            <p>Setup is a one-time fee, agreed in writing before any work starts. It covers the week, the ranked list and the first agent.</p>
          </Rise>
          <Facts items={[...COSTS]} />
        </Chapter>

        <Chapter id="agents-terms" title="Terms" number={8}>
          <Facts items={[...TERMS]} />
        </Chapter>

        <Chapter id="agents-questions" title="Questions" number={9}>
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

        <div className="a-between">
          <Rise className="a-cross">
            <p className="a-cross__line">Is your website bringing you calls? I build those too.</p>
            <ArrowLink href="/websites">Websites</ArrowLink>
          </Rise>
        </div>

        <Chapter id="agents-book" title="Book 15 minutes" number={10} accent>
          <Rise as="p" className="a-statement">What&apos;s the task that eats your evenings?</Rise>
          <Rise as="p" className="a-note">
            Bring it to a 15-minute call. You&apos;ll know whether an agent is the fix, or whether software you already pay for can do it.
          </Rise>
          <Rise className="a-actions a-actions--close">
            <BookButton large />
            <a href={`mailto:${person.email}`} className="a-mail">{person.email}</a>
          </Rise>
        </Chapter>
      </div>
    </article>
  )
}
