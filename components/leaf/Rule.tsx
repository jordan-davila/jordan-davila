/** A hairline that draws with its leaf's arrival: across, or downward when vertical. */
export function Rule({ vertical, className }: { vertical?: boolean; className?: string }) {
  return <span className={['leaf__rule', vertical ? 'leaf__rule--v' : '', className].filter(Boolean).join(' ')} data-leaf-rule={vertical ? 'v' : 'h'} aria-hidden="true" />
}
