import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react'
import toast from 'react-hot-toast'
import type { AuthContextType, User } from '@/types'
import { authApi } from '@/services/api'

// ─── Context ─────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const TOKEN_KEY = 'careercompass_token'

// ─── Provider ────────────────────────────────────────────────

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // ── Helpers ───────────────────────────────────────────────

  const saveToken = (t: string) => {
    localStorage.setItem(TOKEN_KEY, t)
    setToken(t)
  }

  const clearAuth = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  // ── Verify token on mount ─────────────────────────────────

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY)
    if (!storedToken) {
      setIsLoading(false)
      return
    }

    setToken(storedToken)
    authApi
      .getMe(storedToken)
      .then((data) => {
        setUser(data)
      })
      .catch(() => {
        // Token is invalid or expired
        clearAuth()
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [clearAuth])

  // ── login ─────────────────────────────────────────────────

  const login = useCallback(async (email: string, password: string) => {
    const { access_token } = await authApi.login(email, password)
    saveToken(access_token)
    const me = await authApi.getMe(access_token)
    setUser(me)
  }, [])

  // ── register ──────────────────────────────────────────────

  const register = useCallback(
    async (email: string, password: string, fullName: string) => {
      await authApi.register(email, password, fullName)
      // Auto-login after registration
      const { access_token } = await authApi.login(email, password)
      saveToken(access_token)
      const me = await authApi.getMe(access_token)
      setUser(me)
    },
    []
  )

  // ── logout ────────────────────────────────────────────────

  const logout = useCallback(() => {
    clearAuth()
    toast.success('Logged out successfully')
    window.location.href = '/login'
  }, [clearAuth])

  // ── Context value ─────────────────────────────────────────

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    isLoading,
    isAuthenticated: !!user && !!token,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// ─── Hook ─────────────────────────────────────────────────────

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}

export default AuthContext
