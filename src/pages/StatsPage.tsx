import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { training } from '../api/training'
import { useRemote } from '../hooks/useRemote'
import { Button } from '../ui/Button/Button'
import { Card } from '../ui/Card/Card'
import { RemoteContent } from '../ui/Feedback/Feedback'
import { Columns, PageHeader, Row, Stack, Text } from '../ui/Layout/Layout'
import { Progress } from '../ui/Progress/Progress'
import { NumberCell, Table } from '../ui/Table/Table'

export default function StatsPage() {
  const [year, setYear] = useState(new Date().getFullYear())
  const stats = useRemote(useCallback(() => training.stats(year), [year]))
  return (
    <>
      <PageHeader title={`Statistiques ${year}`} actions={<Row>
        <Button size="small" onClick={() => setYear(year - 1)}>← {year - 1}</Button>
        <Button size="small" onClick={() => setYear(year + 1)}>{year + 1} →</Button>
      </Row>} />
      <RemoteContent {...stats} retry={stats.reload}>
        {stats.data && <Columns>
          <Card><Stack compact>
            <h2>Remplissage des sessions</h2>
            {stats.data.sessions.length === 0 && <Text>Aucune session.</Text>}
            {stats.data.sessions.map((session) => {
              const date = new Date(session.start).toLocaleDateString('fr-FR')
              return <Progress key={session.sessionId} label={`Remplissage de ${session.courseTitle}, ${date}`} value={session.confirmed} max={session.seats}>
                <Link to={`/sessions/${session.sessionId}`}>{session.courseTitle}</Link> <Text small inline>{date}</Text>
              </Progress>
            })}
          </Stack></Card>
          <Card>
            <h2>Heures suivies par salarié</h2>
            {stats.data.hoursByEmployee.length === 0 ? <Text>Aucune présence enregistrée.</Text> :
              <Table compact label="Heures suivies par salarié" headers={['Salarié', 'Heures']}>
                {stats.data.hoursByEmployee.map((entry) => <tr key={entry.userId}><td>{entry.userName}</td><NumberCell>{entry.hours} h</NumberCell></tr>)}
              </Table>}
          </Card>
        </Columns>}
      </RemoteContent>
    </>
  )
}
