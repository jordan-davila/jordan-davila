import { InkPlate } from '@/components/Plate'

type Props = { value: number; cell?: number; vertical?: boolean; spoken?: boolean; className?: string }

/** A baked number of record with its Arabic equivalent for screen readers. */
export function KanjiNumber({ value, cell = 26, spoken = true, className = '' }: Props) {
  return <span className={`kanji-number ${className}`}>
    <InkPlate plate={`num-${value}`} layer="over" reveal="enter" style={{ width: `calc(${cell} * var(--uw))` }} />
    {spoken ? <span className="visually-hidden">{value}</span> : null}
  </span>
}
