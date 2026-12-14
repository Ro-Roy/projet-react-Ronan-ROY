import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import type { UserDto } from '../../api/types'
import { Badge } from '../../ui/Badge/Badge'
import { Button } from '../../ui/Button/Button'
import { Card } from '../../ui/Card/Card'
import { Stack, Text } from '../../ui/Layout/Layout'
import './AuthLayout.scss'

export function AuthLayout({ children, user, onLogout }: { children: ReactNode; user: UserDto; onLogout: () => void }) {
  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header__brand">Formations internes</div>
        <nav className="app-header__nav" aria-label="Navigation principale">
          <NavLink to="/" end>Catalogue</NavLink>
          <NavLink to="/me">Mes formations</NavLink>
          <NavLink to="/approvals">Validation</NavLink>
          {user.role === 'ADMIN' && <><NavLink to="/stats">Statistiques</NavLink><NavLink to="/users">Utilisateurs</NavLink></>}
        </nav>
        <div className="app-header__user">
          <span>{user.displayName}</span>
          {user.role === 'ADMIN' && <Badge tone="accent">admin</Badge>}
          <Button variant="ghost" size="small" onClick={onLogout}>Déconnexion</Button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}

export function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <main className="login">
      <div className="login__card">
        <Card>
          <Stack>
            <h1 className="login__title">Formations internes</h1>
            <Text>Catalogue de formations et inscriptions</Text>
            {children}
          </Stack>
        </Card>
      </div>
    </main>
  )
}
