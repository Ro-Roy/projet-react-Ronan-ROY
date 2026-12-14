import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { users } from '../api/users'
import { useRemote } from '../hooks/useRemote'
import { Badge } from '../ui/Badge/Badge'
import { Empty, RemoteContent } from '../ui/Feedback/Feedback'
import { Field } from '../ui/Field/Field'
import { PageHeader, Toolbar } from '../ui/Layout/Layout'
import { Pagination, Table } from '../ui/Table/Table'

export default function UsersPage() {
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const result = useRemote(useCallback(() => users.list(page, search.trim()), [page, search]))
  return (
    <>
      <PageHeader title="Utilisateurs" actions={<Link to="/users/new">Créer un utilisateur</Link>} />
      <Toolbar>
        <Field label="Recherche"><input type="search" placeholder="Nom ou e-mail" value={search} onChange={(event) => {
          setSearch(event.target.value)
          setPage(0)
        }} /></Field>
      </Toolbar>
      <RemoteContent {...result} retry={result.reload}>
        {result.data && (result.data.content.length === 0 ? <Empty>Aucun utilisateur trouvé.</Empty> :
          <Table label="Utilisateurs" headers={['Nom', 'E-mail', 'Rôle', 'Compte', 'Actions']} framed>
            {result.data.content.map((entry) => (
              <tr key={entry.id}>
                <td>{entry.displayName}</td>
                <td>{entry.email}</td>
                <td><Badge tone={entry.role === 'ADMIN' ? 'accent' : undefined}>{entry.role}</Badge></td>
                <td><Badge tone={entry.enabled ? 'success' : 'warning'}>{entry.enabled ? 'Actif' : 'Désactivé'}</Badge></td>
                <td><Link to={`/users/${entry.id}`} aria-label={`Modifier ${entry.displayName}`}>Modifier</Link></td>
              </tr>
            ))}
          </Table>
        )}
        {result.data && <Pagination page={page} totalPages={result.data.totalPages} onPage={setPage} />}
      </RemoteContent>
    </>
  )
}
