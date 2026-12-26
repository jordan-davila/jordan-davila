/** One thing the check found on this site: what it was, what changed, and the measurement on both sides when there is one. */
export type Finding = { area: string; title: string; found: string; fixed: string; before?: string; after?: string }

/** The sample check at /sites/check. Every number is measured in catalog/version-26/review/r21. */
export const check = {
  date: '2026-12-26',
  dateText: '26 December 2026',
  title: 'I ran my own check on this site.',
  lead: 'This is the check I run on a small business’s site, run on mine. Here is what it found, what I changed and what the second scan showed.',
  findings: [
    {
      area: 'Speed',
      title: 'The opening held back the words',
      found: 'On a phone with a slow connection the headline took eleven seconds to appear, because an animation played first.',
      fixed: 'The opening still plays on your first page, but it loads its own files first and stops waiting for the rest after a few seconds.',
      before: '11 s',
      after: '6 s',
    },
    {
      area: 'Search',
      title: 'Every page gave Google an address that forwards',
      found: 'The pages called themselves jordandavila.com. That address sends visitors on to www.jordandavila.com.',
      fixed: 'The pages, the sitemap and the links all use one address now.',
    },
    {
      area: 'Accessibility',
      title: 'Nothing stopped the fish',
      found: 'The koi swims for as long as a page is open. The accessibility guidelines ask for a way to pause motion like that, and the pages had none.',
      fixed: 'Every page has a Pause motion button.',
    },
    {
      area: 'Speed',
      title: 'Pictures were sent far bigger than they were shown',
      found: 'The small Japanese captions in the menu are 13 pixels wide. They were sent up to 768 pixels wide, on every page.',
      fixed: 'Each picture comes in several sizes, and your screen gets the one it needs.',
      before: '610 KB',
      after: '13 KB',
    },
    {
      area: 'Search and AI',
      title: 'Nothing said who runs the site in a form software reads',
      found: 'There was no structured data, and a shared link showed no picture.',
      fixed: 'Each page now describes itself, the service and me, and has its own preview picture.',
    },
    {
      area: 'Security',
      title: 'An old file was still public',
      found: 'A PDF that nothing linked to could still be opened by anyone who had its address.',
      fixed: 'It is gone, and its address leads to the About page.',
    },
    {
      area: 'Security',
      title: 'The browser was given no rules',
      found: 'The server sent no instructions about which files may load or who may put the pages in a frame.',
      fixed: 'It sends both now.',
    },
  ] as Finding[],
  passed: [
    ['Cookies', 'None'],
    ['Tracking', 'No analytics, ad tags or requests to other companies'],
    ['Accessibility scan', 'No errors on any main page, before or after'],
    ['Words in the page', 'All of them are there before any script runs'],
  ] as (readonly [string, string])[],
  limits:
    'A scan finds only part of the accessibility problems, so I also go through the pages by hand. Nobody can guarantee a ranking or a mention in an AI answer.',
  method: 'Speed is measured on a phone-sized screen with a slowed processor and a slow 4G connection.',
  yourself: [
    { title: 'Search for your own address', text: 'Type site: and your web address into Google. You see most of the pages it knows. If your main service is missing, start there.' },
    { title: 'Ask an assistant about your business', text: 'Ask ChatGPT or Gemini what you do, where and for whom. A vague or wrong answer often means your pages never say it plainly.' },
    { title: 'Put the mouse away', text: 'Press Tab through your home page. You should always see where you are, and be able to open the menu and send the form.' },
    { title: 'Open it on your phone, off the Wi-Fi', text: 'Count the seconds until you can read the first line.' },
    { title: 'Look before you accept', text: 'Open your site in a private window and don’t touch the cookie banner. A chat box, a map or a video that is already running usually comes from another company, and it loaded without asking.' },
  ],
  close: 'The first check of your site is free.',
}
