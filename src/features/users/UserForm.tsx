import { useState } from 'react'
import { useNavigate } from 'react-router'
import { auth } from '../../api/client'
import type { Role, UserDto } from '../../api/types'
import { users } from '../../api/users'
import { useAction } from '../../hooks/useRemote'
import { Button } from '../../ui/Button/Button'
import { Card } from '../../ui/Card/Card'
import { ActionFeedback } from '../../ui/Feedback/Feedback'
import { Field, FormGrid } from '../../ui/Field/Field'
import { Row, Stack } from '../../ui/Layout/Layout'

export function UserForm({ user }: { user?: UserDto }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState(user?.email ?? '')
  const [name, setName] = useState(user?.displayName ?? '')
  const [role, setRole] = useState<Role>(user?.role ?? 'USER')
  const [enabled, setEnabled] = useState(user?.enabled ?? true)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState(false)
  const action = useAction()

  function save() {
    const input = { email: email.trim(), displayName: name.trim(), role }
    void action.run(
      () => user ? users.update(user.id, { ...input, enabled }) : users.create({ ...input, password }),
      (updated) => {
        auth.updateUser(updated)
        navigate('/users')
      },
    )
  }

  return (
    <Card>
      <Stack>
        <ActionFeedback error={action.error} />
        <form onSubmit={(event) => { event.preventDefault(); save() }}>
          <Stack>
            <FormGrid>
              <Field label="Nom affiché"><input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></Field>
              <Field label="E-mail"><input required type="email" autoComplete="email" maxLength={255} value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
              <Field label="Rôle">
                <select value={role} onChange={(event) => setRole(event.target.value === 'ADMIN' ? 'ADMIN' : 'USER')}>
                  <option value="USER">Utilisateur</option><option value="ADMIN">Administrateur</option>
                </select>
              </Field>
              {user
                ? <Field label="Compte actif" inline><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} /></Field>
                : <Field label="Mot de passe initial"><input required type="password" autoComplete="new-password" minLength={8} maxLength={100} value={password} onChange={(event) => setPassword(event.target.value)} /></Field>}
            </FormGrid>
            <Row>
              <Button variant="primary" type="submit" disabled={action.pending || confirm}>{user ? 'Enregistrer' : 'Créer'}</Button>
              {user && !confirm && <Button variant="danger" disabled={action.pending} onClick={() => setConfirm(true)}>Supprimer</Button>}
            </Row>
          </Stack>
        </form>
        {user && confirm && (
          <section aria-label="Confirmation de suppression">
            <Stack>
              <p>Supprimer définitivement le compte de {user.displayName} ?</p>
              <Row>
                <Button variant="danger" autoFocus disabled={action.pending} onClick={() =>
                  void action.run(() => users.remove(user.id), () => {
                    if (auth.user()?.id === user.id) auth.logout()
                    navigate('/users')
                  })
                }>Confirmer la suppression</Button>
                <Button disabled={action.pending} onClick={() => setConfirm(false)}>Annuler</Button>
              </Row>
            </Stack>
          </section>
        )}
      </Stack>
    </Card>
  )
}
