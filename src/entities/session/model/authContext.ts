import { createContext, useContext } from 'react'
import type { AdminUser } from '../api/sessionApi'

export interface AuthState {
  user: AdminUser | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
