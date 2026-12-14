import { useState } from 'react'
import { training } from '../api/training'
import { useAction, useRemote } from '../hooks/useRemote'
import { Button } from '../ui/Button/Button'
import { Card, CardHeading } from '../ui/Card/Card'
import { ActionFeedback, Empty, RemoteContent } from '../ui/Feedback/Feedback'
import { PageHeader, Row, Stack } from '../ui/Layout/Layout'

const load = () => training.teamEnrollments('REQUESTED')
const date = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })

export default function ApprovalsPage() {
  const requests = useRemote(load)
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const action = useAction()
  return (
    <>
      <PageHeader title="Demandes d’inscription" description="Accepter confirme la place s’il en reste une, sinon met en liste d’attente." />
      <ActionFeedback error={action.error} success={action.success} />
      <RemoteContent {...requests} retry={requests.reload}>
        {requests.data?.length === 0 && <Empty>Aucune demande en attente.</Empty>}
        <Stack>
          {requests.data?.map((entry) => (
            <Card key={entry.id}>
              <Row between>
                <CardHeading title={`${entry.userName} — ${entry.courseTitle}`} meta={`${date.format(new Date(entry.start))} · ${entry.location}`} />
                <form aria-label={`Décision pour ${entry.userName}`} onSubmit={(event) => {
                  event.preventDefault()
                  void action.run(() => training.reject(entry.id, reasons[entry.id]), requests.reload, 'Demande refusée.')
                }}>
                  <Row>
                    <Button variant="primary" size="small" disabled={action.pending} onClick={() =>
                      void action.run(() => training.approve(entry.id), requests.reload, 'Décision enregistrée.')
                    }>Accepter</Button>
                    <input placeholder="Motif de refus" aria-label={`Motif de refus pour ${entry.userName}`} required maxLength={500}
                      value={reasons[entry.id] ?? ''} onChange={(event) => setReasons({ ...reasons, [entry.id]: event.target.value })} />
                    <Button type="submit" variant="danger" size="small" disabled={action.pending}>Refuser</Button>
                  </Row>
                </form>
              </Row>
            </Card>
          ))}
        </Stack>
      </RemoteContent>
    </>
  )
}
