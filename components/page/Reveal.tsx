import type { ReactNode } from 'react'

/** English content remains visible while the adjacent plates handle arrival. */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>
}
