import { InkPlate } from '@/components/Plate'
import type { Finding } from '@/content/check'
import { Rise } from './Chapter'

/** The findings of a check, ranked: what was found, the change that answers it behind a brushed tick, and the measurement before and after it when both are known. */
export function Findings({ items }: { items: Finding[] }) {
  return (
    <ol className="a-rows a-rows--named a-findings">
      {items.map((item, i) => (
        <Rise as="li" key={item.title}>
          <p className="a-finding__area">{item.area}</p>
          <h3 className="a-rows__name">{item.title}</h3>
          <p className="a-rows__text">{item.found}</p>
          <p className="a-finding__fixed">
            <span className="a-finding__tick" aria-hidden="true"><InkPlate plate={`mark-tick-${(i % 3) + 1}`} tone="vermilion" window={[0.9, 0.68]} /></span>
            <span className="visually-hidden">Fixed: </span>{item.fixed}
          </p>
          {item.before && item.after ? (
            <dl className="a-finding__numbers">
              <div><dt>Before</dt><dd>{item.before}</dd></div>
              <svg viewBox="0 0 44 10" aria-hidden="true"><path d="M0 5h43M38.5 1l4.5 4-4.5 4" vectorEffect="non-scaling-stroke" /></svg>
              <div><dt>After</dt><dd>{item.after}</dd></div>
            </dl>
          ) : null}
        </Rise>
      ))}
    </ol>
  )
}
