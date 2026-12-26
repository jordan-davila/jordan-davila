'use client'

import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { InkPlate } from '@/components/Plate'
import { isStill } from '@/lib/motion'

/** The yes, given by the visitor: a small button in a facts row that stamps the row as done. The stamp drops onto the row, the row gives a little under it, and the button's words become the answer with a way back. The cell keeps one size throughout, so the row never changes height. */
export function Approval() {
  const cell = useRef<HTMLElement>(null)
  const [done, setDone] = useState(false)
  const turn = (next: boolean) => {
    flushSync(() => setDone(next))
    const box = cell.current
    box?.querySelector('button')?.focus({ preventScroll: true })
    if (!box || !next || isStill()) return
    box.querySelector('.a-approve__stamp')?.animate(
      [{ scale: 1.42, rotate: '-11deg', easing: 'cubic-bezier(0.55, 0, 0.9, 0.5)' }, { scale: 0.95, rotate: '-4deg', offset: 0.46, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' }, { scale: 1, rotate: '-5deg' }],
      { duration: 320 },
    )
    box.closest('.a-fact')?.animate([{ translate: '0 0' }, { translate: '0 0', offset: 0.4 }, { translate: '0 2px', offset: 0.56 }, { translate: '0 0' }], { duration: 360, easing: 'ease-out' })
  }
  return (
    <dd ref={cell} className="a-approve" data-done={done ? '' : undefined}>
      {done ? null : (
        <button type="button" className="a-approve__yes" onClick={() => turn(true)}>
          <span className="a-approve__dot" aria-hidden="true" />
          Approve
        </button>
      )}
      <p className="a-approve__said">
        <span aria-live="polite">{done ? <>Approved. <span>It goes out.</span></> : null}</span>
        {done ? <> <button type="button" className="a-approve__undo" onClick={() => turn(false)}>Undo</button></> : null}
      </p>
      <span className="a-approve__stamp" aria-hidden="true"><InkPlate plate="stamp-done" tone="vermilion" reveal="manual" progress={done ? 1 : 0} /></span>
    </dd>
  )
}
