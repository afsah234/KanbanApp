import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.tsx'
import { FullPageLoader } from './FullPageLoader.tsx'

export function HomeRedirect() {
  const { session, loading } = useAuth()
  if (loading) return <FullPageLoader />
  return <Navigate to={session ? '/dashboard' : '/login'} replace />
}
