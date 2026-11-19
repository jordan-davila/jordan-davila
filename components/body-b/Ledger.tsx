import type { ReactNode } from 'react'

/** A column of a ledger table: its key for styling, its header for screen readers, and whether its cells head the row. */
export type LedgerCol = { key: string; label: string; head?: boolean }

type Props = { labelledBy?: string; label?: string; cols: LedgerCol[]; rows: { id: string; cells: ReactNode[] }[]; className?: string }

/** A real table on hairlines. Roles are explicit so it stays a table when phones stack its cells. */
export function Ledger({ labelledBy, label, cols, rows, className = '' }: Props) {
  return (
    <table className={`b-ledger ${className}`} role="table" aria-labelledby={labelledBy} aria-label={label}>
      <thead className="visually-hidden" role="rowgroup">
        <tr role="row">{cols.map((col) => <th key={col.key} role="columnheader" scope="col">{col.label}</th>)}</tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row) => (
          <tr key={row.id} role="row" className="b-ledger__row" data-b-in="">
            {row.cells.map((cell, i) => {
              const col = cols[i]
              return col.head
                ? <th key={col.key} role="rowheader" scope="row" className={`b-ledger__cell b-ledger__cell--${col.key}`}>{cell}</th>
                : <td key={col.key} role="cell" className={`b-ledger__cell b-ledger__cell--${col.key}`}>{cell}</td>
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
