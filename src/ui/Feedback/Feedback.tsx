import type { ReactNode } from 'react'
import { Button } from '../Button/Button'
import './Feedback.scss'

export function Alert({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: ReactNode }) {
  return <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>{children}</div>
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty" role="status">{children}</div>
}

export function RemoteContent({ loading, error, retry, children }: {
  loading: boolean
  error?: string
  retry: () => void
  children: ReactNode
}) {
  if (loading) return <div className="loading" role="status">Chargement…</div>
  if (error) return <Alert tone="error">{error} <Button size="small" onClick={retry}>Réessayer</Button></Alert>
  return <>{children}</>
}

export function ActionFeedback({ error, success }: { error?: string; success?: string }) {
  return error ? <Alert tone="error">{error}</Alert> : success ? <Alert tone="success">{success}</Alert> : null
}
