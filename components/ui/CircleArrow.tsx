/** A hairline circle with an arrow; the circle draws on hover and focus of its link. */
export function CircleArrow({ direction = 'right' }: { direction?: 'right' | 'up-right' | 'down' }) {
  const rotate = direction === 'up-right' ? -45 : direction === 'down' ? 90 : 0
  return (
    <svg className="circle-arrow" viewBox="0 0 48 48" aria-hidden="true">
      <circle className="circle-arrow__ring" cx="24" cy="24" r="23" />
      <circle className="circle-arrow__draw" cx="24" cy="24" r="23" pathLength="1" />
      <g transform={`rotate(${rotate} 24 24)`}>
        <path className="circle-arrow__head" d="M16 24h15M26 19l5 5-5 5" />
      </g>
    </svg>
  )
}
