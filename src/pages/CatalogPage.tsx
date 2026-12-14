import { useCallback, useState } from 'react'
import { auth } from '../api/client'
import { training } from '../api/training'
import { CourseForm, SessionForm } from '../features/training/CourseForms'
import { SessionChip } from '../features/training/TrainingDisplay'
import { useRemote } from '../hooks/useRemote'
import { Button } from '../ui/Button/Button'
import { Card, CardHeading } from '../ui/Card/Card'
import { Alert, Empty, RemoteContent } from '../ui/Feedback/Feedback'
import { Field } from '../ui/Field/Field'
import { PageHeader, Row, Section, Stack, Text, Toolbar } from '../ui/Layout/Layout'

export default function CatalogPage() {
  const [theme, setTheme] = useState('')
  const [search, setSearch] = useState('')
  const [sessionFor, setSessionFor] = useState<string>()
  const [sessionCreated, setSessionCreated] = useState(false)
  const filtered = Boolean(theme || search.trim())
  const all = useRemote(training.catalog)
  const matches = useRemote(useCallback(() => filtered ? training.catalog(theme, search.trim()) : Promise.resolve(undefined), [filtered, theme, search]))
  const courses = filtered ? matches : all
  const themes = [...new Set(all.data?.map((course) => course.theme))].sort((a, b) => a.localeCompare(b, 'fr'))
  const reload = () => { all.reload(); if (filtered) matches.reload() }

  return (
    <>
      <PageHeader title="Catalogue des formations" description="L’inscription est soumise à l’accord de votre manager." />
      <Toolbar>
        <Field label="Recherche"><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></Field>
        <Field label="Thème">
          <select value={theme} onChange={(event) => setTheme(event.target.value)}>
            <option value="">Tous</option>
            {themes.map((value) => <option key={value}>{value}</option>)}
          </select>
        </Field>
      </Toolbar>
      {sessionCreated && <Alert tone="success">Session ajoutée.</Alert>}
      <RemoteContent {...courses} retry={reload}>
        {courses.data?.length === 0 && <Empty>Aucune formation.</Empty>}
        <Stack>
          {courses.data?.map((course) => (
            <Card key={course.id}>
              <Stack compact>
                <Row between>
                  <CardHeading title={course.title} meta={`${course.theme} · ${course.durationHours} h · par ${course.trainerName}`} />
                  {auth.user()?.role === 'ADMIN' && (
                    <Button size="small" aria-expanded={sessionFor === course.id} onClick={() => {
                      setSessionCreated(false)
                      setSessionFor(sessionFor === course.id ? undefined : course.id)
                    }}>+ Session</Button>
                  )}
                </Row>
                <Text>{course.description}</Text>
                {course.sessions.length === 0
                  ? <Text small>Aucune session programmée.</Text>
                  : <Row>{course.sessions.map((session) => <SessionChip key={session.id} session={session} />)}</Row>}
                {sessionFor === course.id && <SessionForm courseId={course.id} onCreated={() => {
                  setSessionFor(undefined)
                  setSessionCreated(true)
                  reload()
                }} />}
              </Stack>
            </Card>
          ))}
        </Stack>
      </RemoteContent>
      {auth.user()?.role === 'ADMIN' && <CourseCreation onCreated={reload} />}
    </>
  )
}

function CourseCreation({ onCreated }: { onCreated: () => void }) {
  const candidates = useRemote(training.candidates)
  return (
    <Section>
      <RemoteContent {...candidates} retry={candidates.reload}>
        {candidates.data && <CourseForm candidates={candidates.data} onCreated={onCreated} />}
      </RemoteContent>
    </Section>
  )
}
