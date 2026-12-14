import type { ReactNode } from 'react'
import './Card.scss'

export function Card({ children }: { children: ReactNode }) {
  return <div className="card">{children}</div>
}

export function CardHeading({ title, meta }: { title: string; meta?: ReactNode }) {
  return <div><h2 className="card__title">{title}</h2>{meta && <p className="card__meta">{meta}</p>}</div>
}
