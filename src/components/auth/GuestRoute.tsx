import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.tsx'
import { safeNextPath } from '../../lib/paths.ts'
import { FullPageLoader } from './FullPageLoader.tsx'

export function GuestRoute() {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageLoader />
  if (session) {
    const from = (location.state as { from?: unknown } | null)?.from
    return <Navigate to={safeNextPath(from)} replace />
  }

  return <Outlet />
}
