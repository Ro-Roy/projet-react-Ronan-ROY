import { useState } from 'react'
import { auth } from '../api/client'
import { LoginLayout } from '../features/auth/AuthLayout'
import { useAction } from '../hooks/useRemote'
import { Button } from '../ui/Button/Button'
import { ActionFeedback, Alert } from '../ui/Feedback/Feedback'
import { Field } from '../ui/Field/Field'
import { Stack } from '../ui/Layout/Layout'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const action = useAction()

  return (
    <LoginLayout>
      {auth.sessionExpired() && !action.error && <Alert>Votre session a expiré. Reconnectez-vous.</Alert>}
      <ActionFeedback error={action.error} />
      <form onSubmit={(event) => {
        event.preventDefault()
        void action.run(() => auth.login(email.trim(), password))
      }}>
        <Stack>
          <Field label="Email"><input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required autoFocus /></Field>
          <Field label="Mot de passe"><input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></Field>
          <Button type="submit" variant="primary" disabled={action.pending}>{action.pending ? 'Connexion…' : 'Se connecter'}</Button>
        </Stack>
      </form>
    </LoginLayout>
  )
}
