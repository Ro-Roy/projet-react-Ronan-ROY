import type { ReactNode } from 'react'
import './Progress.scss'

export function Progress({ label, value, max, children }: { label: string; value: number; max: number; children: ReactNode }) {
  return (
    <div className="fill-row">
      <span>{children}</span>
      <progress className="progress" aria-label={label} value={value} max={max} />
      <span className="progress-count">{value}/{max}</span>
    </div>
  )
}
