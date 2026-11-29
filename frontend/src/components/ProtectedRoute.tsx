import { type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

interface ProtectedRouteProps {
  children: ReactNode
}

/**
 * Wraps a route that requires the user to be authenticated.
 *
 * - While the auth state is being determined (initial token check),
 *   renders a full-screen loading spinner.
 * - If not authenticated, redirects to /login, preserving the
 *   original destination in location.state so the login page can
 *   redirect back after a successful sign-in.
 * - If authenticated, renders the child component.
 */
export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          {/* Compass spinner */}
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-orange/20" />
            <div className="absolute inset-0 rounded-full border-4 border-t-orange animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center text-2xl select-none">
              🧭
            </div>
          </div>
          <p className="text-text-secondary text-sm font-medium">Loading CareerCompass…</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}
