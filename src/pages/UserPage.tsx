import { useCallback } from 'react'
import { useParams } from 'react-router'
import { users } from '../api/users'
import { UserForm } from '../features/users/UserForm'
import { useRemote } from '../hooks/useRemote'
import { RemoteContent } from '../ui/Feedback/Feedback'
import { DetailLayout, PageHeader } from '../ui/Layout/Layout'

export default function UserPage() {
  const { id } = useParams()
  return (
    <DetailLayout backTo="/users" backLabel="← Utilisateurs">
      <PageHeader title={id ? 'Modifier un utilisateur' : 'Créer un utilisateur'} />
      {id ? <ExistingUser key={id} id={id} /> : <UserForm />}
    </DetailLayout>
  )
}

function ExistingUser({ id }: { id: string }) {
  const user = useRemote(useCallback(() => users.get(id), [id]))
  return <RemoteContent {...user} retry={user.reload}>{user.data && <UserForm user={user.data} />}</RemoteContent>
}
