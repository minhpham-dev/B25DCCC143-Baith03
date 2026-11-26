import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import type { Location } from 'react-router-dom'

export default function ProtectedRoute() {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    const from: Pick<Location, 'pathname' | 'search' | 'hash'> = {
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
    }
    return <Navigate to="/login" replace state={{ from }} />
  }

  return <Outlet />
}
