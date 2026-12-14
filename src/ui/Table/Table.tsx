import type { ReactNode } from 'react'
import { Button } from '../Button/Button'
import './Table.scss'

export function Table({ children, label, headers, compact, framed }: {
  children: ReactNode
  label: string
  headers: string[]
  compact?: boolean
  framed?: boolean
}) {
  return (
    <div className="table-wrap">
      <table aria-label={label} className={['table', compact && 'table--compact', framed && 'table--framed'].filter(Boolean).join(' ')}>
        <thead><tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function NumberCell({ children }: { children: ReactNode }) {
  return <td className="num">{children}</td>
}

export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (page: number) => void }) {
  if (totalPages < 2) return null
  return (
    <nav className="pagination" aria-label="Pagination">
      <Button size="small" disabled={page === 0} onClick={() => onPage(page - 1)}>Précédente</Button>
      <span>Page {page + 1} sur {totalPages}</span>
      <Button size="small" disabled={page + 1 >= totalPages} onClick={() => onPage(page + 1)}>Suivante</Button>
    </nav>
  )
}
