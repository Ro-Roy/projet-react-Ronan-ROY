import { useState } from 'react'
import { training } from '../../api/training'
import type { CourseRequest, UserSummary } from '../../api/types'
import { useAction } from '../../hooks/useRemote'
import { Button } from '../../ui/Button/Button'
import { Card } from '../../ui/Card/Card'
import { ActionFeedback } from '../../ui/Feedback/Feedback'
import { Field, FormGrid, SeatsInput } from '../../ui/Field/Field'
import { Row, Stack } from '../../ui/Layout/Layout'

const emptyCourse: CourseRequest = { title: '', theme: '', trainerId: '', durationHours: 7, description: '' }

export function CourseForm({ candidates, onCreated }: { candidates: UserSummary[]; onCreated: () => void }) {
  const [form, setForm] = useState(emptyCourse)
  const action = useAction()

  return (
    <Card>
      <form onSubmit={(event) => {
        event.preventDefault()
        void action.run(() => training.createCourse(form), () => {
          setForm(emptyCourse)
          onCreated()
        }, 'Formation créée.')
      }}>
        <Stack>
          <h2>Nouvelle formation</h2>
          <ActionFeedback error={action.error} success={action.success} />
          <FormGrid>
            <Field label="Titre"><input required maxLength={150} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></Field>
            <Field label="Thème"><input required maxLength={60} value={form.theme} onChange={(event) => setForm({ ...form, theme: event.target.value })} /></Field>
            <Field label="Formateur">
              <select required value={form.trainerId} onChange={(event) => setForm({ ...form, trainerId: event.target.value })}>
                <option value="">—</option>
                {candidates.map((person) => <option key={person.id} value={person.id}>{person.displayName}</option>)}
              </select>
            </Field>
            <Field label="Durée (h)"><input required type="number" min={0.5} max={100} step="any" value={form.durationHours || ''} onChange={(event) => setForm({ ...form, durationHours: Number(event.target.value) })} /></Field>
            <Field label="Description" full><textarea required maxLength={2000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Field>
          </FormGrid>
          <Button type="submit" variant="primary" disabled={action.pending}>Créer</Button>
        </Stack>
      </form>
    </Card>
  )
}

export function SessionForm({ courseId, onCreated }: { courseId: string; onCreated: () => void }) {
  const [form, setForm] = useState({ start: '', end: '', location: '', seats: 10 })
  const action = useAction()
  return (
    <form onSubmit={(event) => {
      event.preventDefault()
      void action.run(() => training.addSession(courseId, form), onCreated)
    }}>
      <ActionFeedback error={action.error} />
      <Row>
        <input type="datetime-local" required aria-label="Début" value={form.start} onChange={(event) => setForm({ ...form, start: event.target.value })} />
        <input type="datetime-local" required aria-label="Fin" min={form.start || undefined} value={form.end} onChange={(event) => setForm({ ...form, end: event.target.value })} />
        <input required placeholder="Lieu" aria-label="Lieu" maxLength={120} value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
        <SeatsInput aria-label="Places" value={form.seats || ''} onChange={(event) => setForm({ ...form, seats: Number(event.target.value) })} />
        <Button type="submit" variant="primary" size="small" disabled={action.pending}>Ajouter</Button>
      </Row>
    </form>
  )
}
