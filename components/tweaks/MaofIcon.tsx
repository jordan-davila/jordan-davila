import type { ReactNode } from 'react'

const PATHS: Record<string, ReactNode> = {
  undo: <path d="M6 4 3 7l3 3M3.5 7H10a3.5 3.5 0 0 1 0 7H8" />,
  redo: <path d="m10 4 3 3-3 3M12.5 7H6a3.5 3.5 0 0 0 0 7h2" />,
  compare: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M8 2.5v11" />
      <path d="M8 2.5a5.5 5.5 0 0 0 0 11z" fill="currentColor" stroke="none" />
    </>
  ),
  presets: <path d="M3 4h10M3 8h10M3 12h6" />,
  close: <path d="m4 4 8 8M12 4l-8 8" />,
  reset: <path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v2.6h2.6" />,
  dice: (
    <>
      <rect x="2.5" y="2.5" width="11" height="11" rx="2.5" />
      <circle cx="5.6" cy="5.6" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="10.4" cy="10.4" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="8" cy="8" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="10.4" cy="5.6" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="5.6" cy="10.4" r="0.9" fill="currentColor" stroke="none" />
    </>
  ),
  chevron: <path d="m5.5 6.5 2.5 2.5 2.5-2.5" />,
  left: <path d="m9.5 4.5-3.5 3.5 3.5 3.5" />,
  right: <path d="m6.5 4.5 3.5 3.5-3.5 3.5" />,
  search: (
    <>
      <circle cx="7" cy="7" r="4" />
      <path d="m10 10 3 3" />
    </>
  ),
  dockRight: (
    <>
      <rect x="2" y="3" width="12" height="10" rx="2" />
      <path d="M9.5 3v10" />
    </>
  ),
  dockLeft: (
    <>
      <rect x="2" y="3" width="12" height="10" rx="2" />
      <path d="M6.5 3v10" />
    </>
  ),
  dockBottom: (
    <>
      <rect x="2" y="3" width="12" height="10" rx="2" />
      <path d="M2 9.5h12" />
    </>
  ),
  float: (
    <>
      <rect x="2" y="3" width="12" height="10" rx="2" />
      <rect x="5.5" y="5.5" width="5" height="4" rx="1" />
    </>
  ),
  copy: (
    <>
      <rect x="5" y="5" width="8" height="8" rx="1.5" />
      <path d="M3 10.5V4.5A1.5 1.5 0 0 1 4.5 3h6" />
    </>
  ),
  link: (
    <path d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.7.7M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.7-.7" />
  ),
  import: (
    <path d="M8 2.5v7m-3-3 3 3 3-3M3 11.5v1A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5v-1" />
  ),
  grip: <path d="M6 4h.01M10 4h.01M6 8h.01M10 8h.01M6 12h.01M10 12h.01" strokeWidth="2.2" />,
  plus: <path d="M8 3.5v9M3.5 8h9" />,
  pencil: <path d="m10.5 3 2.5 2.5L6 12.5H3.5V10z" />,
  trash: <path d="M3.5 5h9M6.5 5V3.5h3V5M5 5l.6 8h4.8L11 5" />,
}

/** A 16 px stroke icon for the tweak bar. */
export function MaofIcon({ name, size = 16 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}
