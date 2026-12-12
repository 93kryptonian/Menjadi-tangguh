import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export function ProtectedRoute() {
  const { user, exitPath } = useAuth()
  const loc = useLocation()
  const exit = exitPath.current
  // Tujuan logout hanya berlaku sekali.
  useEffect(() => { if (!user) exitPath.current = null }, [user, exitPath])
  if (!user && exit) return <Navigate to={exit} replace />
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname, protectedNotice: true }} />
  return <Outlet />
}
