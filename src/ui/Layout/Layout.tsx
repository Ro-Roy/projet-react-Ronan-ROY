import type { ReactNode } from 'react'
import { Link } from 'react-router'
import './Layout.scss'

type Content = { children: ReactNode }

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return <header className="page-header"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions}</header>
}

export function Stack({ children, compact }: Content & { compact?: boolean }) {
  return <div className={compact ? 'stack stack--small' : 'stack'}>{children}</div>
}

export function Row({ children, between }: Content & { between?: boolean }) {
  return <div className={between ? 'row row--between' : 'row'}>{children}</div>
}

export function Columns({ children }: Content) {
  return <div className="grid grid--2">{children}</div>
}

export function Toolbar({ children }: Content) {
  return <div className="toolbar">{children}</div>
}

export function Section({ children }: Content) {
  return <section className="section">{children}</section>
}

export function DetailLayout({ children, backTo, backLabel }: Content & { backTo: string; backLabel: string }) {
  return <div className="narrow-page"><Link to={backTo} className="back-link">{backLabel}</Link>{children}</div>
}

export function Text({ children, small, tone = 'muted', inline }: Content & {
  small?: boolean; tone?: 'muted' | 'danger' | 'normal'; inline?: boolean
}) {
  const Tag = inline ? 'span' : 'p'
  return <Tag className={[`text--${tone}`, small && 'small'].filter(Boolean).join(' ')}>{children}</Tag>
}
