type Props = { ring?: boolean; large?: boolean; className?: string }

/** The vermilion dot, filled or as a ring. */
export function Dot({ ring, large, className }: Props) {
  return (
    <span
      className={['dot', ring ? 'dot--ring' : '', large ? 'dot--large' : '', className].filter(Boolean).join(' ')}
      aria-hidden="true"
    />
  )
}
