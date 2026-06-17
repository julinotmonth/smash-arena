import { Navigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/authStore'

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  const location = useLocation()
  
  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${location.pathname}${location.search}`} replace />
  }
  return children
}

export const AdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore()
  
  if (!isAuthenticated || user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }
  return children
}
