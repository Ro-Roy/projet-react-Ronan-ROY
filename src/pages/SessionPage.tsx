import { useCallback, useState } from 'react'
import { useParams } from 'react-router'
import { auth } from '../api/client'
import { training } from '../api/training'
import type { SessionDetailDto } from '../api/types'
import { EnrollmentBadge, enrollmentLabels, places } from '../features/training/TrainingDisplay'
import { useAction, useRemote } from '../hooks/useRemote'
import { Badge } from '../ui/Badge/Badge'
import { Button } from '../ui/Button/Button'
import { Card } from '../ui/Card/Card'
import { ActionFeedback, Alert, RemoteContent } from '../ui/Feedback/Feedback'
import { Field } from '../ui/Field/Field'
import { DetailLayout, Row, Section, Stack, Text } from '../ui/Layout/Layout'
import { Table } from '../ui/Table/Table'

const date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short' })
const time = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })

export default function SessionPage() {
  const { id = '' } = useParams()
  return <SessionRoute key={id} id={id} />
}

function SessionRoute({ id }: { id: string }) {
  const detail = useRemote(useCallback(() => training.getSession(id), [id]))
  const action = useAction()
  return (
    <DetailLayout backTo="/" backLabel="← Catalogue">
      <ActionFeedback error={action.error} success={action.success} />
      <RemoteContent {...detail} retry={detail.reload}>
        {detail.data && <SessionDetails detail={detail.data} action={action} reload={detail.reload} />}
      </RemoteContent>
    </DetailLayout>
  )
}

function SessionDetails({ detail, action, reload }: {
  detail: SessionDetailDto; action: ReturnType<typeof useAction>; reload: () => void
}) {
  const { session, attendees, trainerName, courseTitle } = detail
  const [present, setPresent] = useState(() => attendees.filter((entry) => entry.present).map((entry) => entry.userId))
  const started = Date.parse(session.start) <= Date.now()
  const canCancel = session.myStatus && ['REQUESTED', 'CONFIRMED', 'WAITLISTED'].includes(session.myStatus)
    && Date.parse(session.start) - Date.now() >= 48 * 3_600_000
  return (
    <>
      <h1>{courseTitle}</h1>
      <Text>avec {trainerName} · {session.location}</Text>
      <Card>
        <Stack>
          <p>{date.format(new Date(session.start))} → {time.format(new Date(session.end))}</p>
          <Row>
            <Badge>{session.confirmed} / {session.seats} confirmés</Badge>
            {session.waitlisted > 0 && <Badge tone="warning">{session.waitlisted} en attente</Badge>}
            <Badge tone={session.remaining ? 'success' : 'danger'}>{places(session.remaining)}</Badge>
          </Row>
          {session.myStatus && <Alert>
            {enrollmentLabels[session.myStatus]}{session.myWaitlistPosition ? ` (position ${session.myWaitlistPosition})` : ''}
            {canCancel && <> <Button variant="ghost" size="small" disabled={action.pending} onClick={() =>
              void action.run(() => training.cancel(session.id), reload, 'Désinscription enregistrée.')
            }>Me désinscrire</Button></>}
          </Alert>}
          {!started && (!session.myStatus || ['REJECTED', 'CANCELLED'].includes(session.myStatus)) &&
            <Button variant="primary" disabled={action.pending} onClick={() =>
              void action.run(() => training.enroll(session.id), reload, 'Demande envoyée.')
            }>Demander l’inscription</Button>}
          <Text small>Désinscription possible jusqu’à 48 h avant la session.</Text>
        </Stack>
      </Card>
      {(auth.user()?.role === 'ADMIN' || attendees.length > 0) && (
        <Section><Card><Stack>
          <h2>Participants</h2>
          {attendees.length === 0 ? <Text>Aucun inscrit.</Text> : <Table compact label="Participants" headers={['Nom', 'Statut', 'Présence']}>
            {attendees.map((entry) => (
              <tr key={entry.enrollmentId}>
                <td>{entry.userName}</td>
                <td><EnrollmentBadge status={entry.status} position={entry.waitlistPosition} /></td>
                <td>{entry.status === 'CONFIRMED' && session.past &&
                  <Field label="Présent" inline><input type="checkbox" checked={present.includes(entry.userId)} onChange={(event) => {
                    setPresent(event.target.checked ? [...present, entry.userId] : present.filter((id) => id !== entry.userId))
                  }} /></Field>}
                </td>
              </tr>
            ))}
          </Table>}
          {session.past && attendees.some((entry) => entry.status === 'CONFIRMED') && <Button variant="primary" disabled={action.pending} onClick={() =>
            void action.run(() => training.attendance(session.id, present), reload, 'Présences enregistrées.')
          }>Enregistrer les présences</Button>}
        </Stack></Card></Section>
      )}
    </>
  )
}
