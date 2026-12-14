import { Link } from 'react-router'
import type { CertificateDto, EnrollmentStatus, SessionDto } from '../../api/types'
import { Badge, type BadgeTone } from '../../ui/Badge/Badge'
import { Button } from '../../ui/Button/Button'
import { Card } from '../../ui/Card/Card'
import { Row, Text } from '../../ui/Layout/Layout'
import './TrainingDisplay.scss'

export const enrollmentLabels: Record<EnrollmentStatus, string> = {
  REQUESTED: 'En attente du manager',
  CONFIRMED: 'Confirmée',
  WAITLISTED: "Liste d’attente",
  REJECTED: 'Refusée',
  CANCELLED: 'Annulée',
}
const tones: Partial<Record<EnrollmentStatus, BadgeTone>> = {
  REQUESTED: 'warning', CONFIRMED: 'success', WAITLISTED: 'info', REJECTED: 'danger',
}

export function EnrollmentBadge({ status, position }: { status: EnrollmentStatus; position?: number | null }) {
  return <Badge tone={tones[status]}>{enrollmentLabels[status]}{position ? ` #${position}` : ''}</Badge>
}

export const places = (count: number) => count ? `${count} place(s)` : 'complet'
const chipDate = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function SessionChip({ session }: { session: SessionDto }) {
  return (
    <Link to={`/sessions/${session.id}`} className={session.remaining ? 'session-chip' : 'session-chip session-chip--full'}>
      {chipDate.format(new Date(session.start))} · {session.location} · {places(session.remaining)}
      {session.myStatus && <EnrollmentBadge status={session.myStatus} position={session.myWaitlistPosition} />}
    </Link>
  )
}

export function Certificate({ certificate, onClose }: { certificate: CertificateDto; onClose: () => void }) {
  const date = new Date(`${certificate.date}T12:00:00`).toLocaleDateString('fr-FR')
  return (
    <section className="certificate" aria-label="Attestation">
      <Card>
        <h2>Attestation de formation</h2>
        <p>Nous attestons que <strong>{certificate.userName}</strong> a suivi la formation <strong>« {certificate.courseTitle} »</strong> animée par {certificate.trainerName}, le {date}, pour une durée de {certificate.hours} heures.</p>
        <Text small>Référence {certificate.reference}</Text>
        <Row><Button onClick={() => window.print()}>Imprimer</Button><Button variant="ghost" onClick={onClose}>Fermer</Button></Row>
      </Card>
    </section>
  )
}
