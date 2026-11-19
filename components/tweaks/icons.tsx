import type { ReactNode } from 'react'

const svg = (body: ReactNode) => (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    {body}
  </svg>
)

/** The bar's line icons, drawn on a 16 grid with the site's hairline weight. */
export const Icon = {
  undo: svg(<path d="M5.5 4 2.5 7l3 3M2.8 7H10a3.5 3.5 0 0 1 0 7H7" />),
  redo: svg(<path d="m10.5 4 3 3-3 3M13.2 7H6a3.5 3.5 0 0 0 0 7h3" />),
  close: svg(<path d="m4 4 8 8M12 4l-8 8" />),
  collapse: svg(<path d="M10 3 5 8l5 5" />),
  expand: svg(<path d="m6 3 5 5-5 5" />),
  dock: svg(<path d="M2.5 3.5h11v9h-11zM9.5 3.5v9" />),
  eye: svg(<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />),
  help: svg(<path d="M6 6a2 2 0 1 1 2.8 1.8C8.3 8 8 8.4 8 9v.6M8 12v.2M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" />),
  search: svg(<path d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.6-1.4L14 14" />),
  dice: svg(<path d="M3 3h10v10H3zM6 6h.01M10 6h.01M8 8h.01M6 10h.01M10 10h.01" />),
  reset: svg(<path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5V5h2.5" />),
  nudge: svg(<path d="M2 11c2-4 4 2 6-2s4 2 6-2" />),
  lock: svg(<path d="M4 7.5h8v6H4zM5.5 7.5V5a2.5 2.5 0 0 1 5 0v2.5" />),
  unlock: svg(<path d="M4 7.5h8v6H4zM5.5 7.5V5a2.5 2.5 0 0 1 4.8-1" />),
  copy: svg(<path d="M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3" />),
  link: svg(<path d="M6.5 9.5 9.5 6.5M7 4.5l1-1a2.8 2.8 0 0 1 4 4l-1 1M9 11.5l-1 1a2.8 2.8 0 0 1-4-4l1-1" />),
  paste: svg(<path d="M5 3.5H3.5v10h9v-10H11M6 2.5h4v2H6z" />),
  save: svg(<path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />),
  trash: svg(<path d="M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.7 9h5.6l.7-9" />),
  pencil: svg(<path d="m10.5 2.5 3 3-8 8h-3v-3z" />),
  flip: svg(<path d="M2.5 5.5h10l-2.5-2.5M13.5 10.5h-10L6 13" />),
  chevron: (
    <svg viewBox="0 0 10 10" className="tw-sec__chev" aria-hidden="true" focusable="false">
      <path d="M2 3.5l3 3 3-3" />
    </svg>
  ),
}
