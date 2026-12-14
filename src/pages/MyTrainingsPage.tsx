import { useState } from 'react'
import { Link } from 'react-router'
import { training } from '../api/training'
import type { CertificateDto } from '../api/types'
import { Certificate, EnrollmentBadge } from '../features/training/TrainingDisplay'
import { useAction, useRemote } from '../hooks/useRemote'
import { Button } from '../ui/Button/Button'
import { ActionFeedback, Empty, RemoteContent } from '../ui/Feedback/Feedback'
import { PageHeader, Text } from '../ui/Layout/Layout'
import { Table } from '../ui/Table/Table'

export default function MyTrainingsPage() {
  const enrollments = useRemote(training.myEnrollments)
  const [certificate, setCertificate] = useState<CertificateDto>()
  const action = useAction()
  return (
    <>
      <PageHeader title="Mes formations" />
      <ActionFeedback error={action.error} />
      <RemoteContent {...enrollments} retry={enrollments.reload}>
        {enrollments.data?.length === 0
          ? <Empty>Aucune inscription. <Link to="/">Voir le catalogue</Link></Empty>
          : enrollments.data && <Table label="Mes inscriptions" headers={['Formation', 'Date', 'Statut', 'Détail', 'Attestation']} framed>
            {enrollments.data.map((entry) => (
              <tr key={entry.id}>
                <td><Link to={`/sessions/${entry.sessionId}`}>{entry.courseTitle}</Link></td>
                <td>{new Date(entry.start).toLocaleDateString('fr-FR')}</td>
                <td><EnrollmentBadge status={entry.status} position={entry.waitlistPosition} /></td>
                <td>{entry.reason && <Text small inline tone="danger">{entry.reason}</Text>}{entry.present === false && 'Absent'}</td>
                <td>{entry.present && <Button size="small" disabled={action.pending} onClick={() => {
                  setCertificate(undefined)
                  void action.run(() => training.certificate(entry.id), setCertificate)
                }}>Attestation</Button>}</td>
              </tr>
            ))}
          </Table>}
      </RemoteContent>
      {certificate && <Certificate certificate={certificate} onClose={() => setCertificate(undefined)} />}
    </>
  )
}
