import type { ReactNode } from 'react'
import './Badge.scss'

export type BadgeTone = 'accent' | 'info' | 'success' | 'warning' | 'danger'

export function Badge({ children, tone }: { children: ReactNode; tone?: BadgeTone }) {
  return <span className={tone ? `badge badge--${tone}` : 'badge'}>{children}</span>
}
