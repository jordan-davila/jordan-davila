import { KanjiNumber } from '@/components/jp/KanjiNumber'

/** Numbered ruled rows for project highlights, records and build details. */
export function ProjectRows({ items }: { items: string[] }) {
  return <ol className="project-ruled">{items.map((item, index) => <li key={item} data-koi-avoid=""><KanjiNumber value={index + 1} /><p data-koi-avoid="">{item}</p></li>)}</ol>
}
