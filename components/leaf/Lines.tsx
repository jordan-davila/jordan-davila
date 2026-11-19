'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ElementType, type ReactNode } from 'react'

type Props = { as?: ElementType; id?: string; className?: string; children: ReactNode }

const useLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** The rendered lines of a single text node, measured with a range. */
function measure(el: HTMLElement): string[] {
  const node = el.firstChild
  if (!node || node.nodeType !== Node.TEXT_NODE) return []
  const text = node.textContent ?? ''
  const range = document.createRange()
  const lines: string[] = []
  const word = /\S+\s*/g
  let line = '', top: number | null = null, match: RegExpExecArray | null
  while ((match = word.exec(text))) {
    range.setStart(node, match.index)
    range.setEnd(node, match.index + match[0].trimEnd().length)
    const rect = range.getClientRects()[0]
    const y: number = rect ? rect.top : top ?? 0
    if (top !== null && rect && Math.abs(y - top) > rect.height * 0.5) { lines.push(line.trimEnd()); line = '' }
    if (rect) top = y
    line += match[0]
  }
  if (line.trim()) lines.push(line.trimEnd())
  return lines
}

/** Text that arrives line by line out of a mask. A string is split into its rendered lines after the fonts load; other children rise as one block. The text stays real text for assistive tech. */
export function Lines({ as: Tag = 'p', id, className, children }: Props) {
  const ref = useRef<HTMLElement>(null)
  const text = typeof children === 'string' || typeof children === 'number' ? String(children) : null
  const [lines, setLines] = useState<string[] | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let live = true
    document.fonts.ready.then(() => { if (live) setReady(true) })
    return () => { live = false }
  }, [])

  useLayout(() => {
    if (text === null || !ready || lines !== null || !ref.current) return
    const next = measure(ref.current)
    if (next.length) setLines(next)
  }, [text, ready, lines])

  useEffect(() => {
    const el = ref.current
    if (text === null || !ready || !el) return
    let width = el.getBoundingClientRect().width
    const again = () => setLines(null)
    const sized = new ResizeObserver(([entry]) => {
      if (Math.abs(entry.contentRect.width - width) < 0.5) return
      width = entry.contentRect.width
      again()
    })
    sized.observe(el)
    window.addEventListener('nijimi:leaf-tuning', again)
    return () => { sized.disconnect(); window.removeEventListener('nijimi:leaf-tuning', again) }
  }, [text, ready])

  useEffect(() => {
    if (lines) ref.current?.dispatchEvent(new CustomEvent('leaf:lines', { bubbles: true }))
  }, [lines])

  const cls = ['lines', className].filter(Boolean).join(' ')
  if (text === null) return <Tag ref={ref} id={id} className={cls} data-koi-avoid=""><span className="lines__line"><span className="lines__inner">{children}</span></span></Tag>
  return (
    <Tag ref={ref} id={id} className={cls} data-koi-avoid="">
      {lines ? lines.map((line, i) => <span key={i} className="lines__line"><span className="lines__inner">{i < lines.length - 1 ? `${line} ` : line}</span></span>) : text}
    </Tag>
  )
}
