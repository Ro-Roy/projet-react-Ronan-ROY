import { useSyncExternalStore, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router'
import { auth } from './api/client'
import { AuthLayout } from './features/auth/AuthLayout'
import ApprovalsPage from './pages/ApprovalsPage'
import CatalogPage from './pages/CatalogPage'
import LoginPage from './pages/LoginPage'
import MyTrainingsPage from './pages/MyTrainingsPage'
import SessionPage from './pages/SessionPage'
import StatsPage from './pages/StatsPage'
import UsersPage from './pages/UsersPage'
import UserPage from './pages/UserPage'

function ProtectedLayout() {
  const user = useSyncExternalStore(auth.subscribe, auth.user)
  const { pathname, search } = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: pathname + search }} replace />
  return <AuthLayout user={user} onLogout={auth.logout}><Outlet /></AuthLayout>
}

function Admin({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(auth.subscribe, auth.user)
  return user?.role === 'ADMIN' ? children : <Navigate to="/" replace />
}

function LoginRoute() {
  const user = useSyncExternalStore(auth.subscribe, auth.user)
  const { state } = useLocation()
  return user ? <Navigate to={state?.from ?? '/'} replace /> : <LoginPage />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginRoute />} />
        <Route element={<ProtectedLayout />}>
          <Route index element={<CatalogPage />} />
          <Route path="sessions/:id" element={<SessionPage />} />
          <Route path="me" element={<MyTrainingsPage />} />
          <Route path="approvals" element={<ApprovalsPage />} />
          <Route path="stats" element={<Admin><StatsPage /></Admin>} />
          <Route path="users" element={<Admin><UsersPage /></Admin>} />
          <Route path="users/new" element={<Admin><UserPage /></Admin>} />
          <Route path="users/:id" element={<Admin><UserPage /></Admin>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
