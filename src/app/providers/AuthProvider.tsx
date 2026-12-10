import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { type AdminUser, AuthContext, login as apiLogin } from '@/entities/session'
import { safeStorage } from '@/shared/lib'

const STORAGE_KEY = 'pet-admin-auth'

function readStored(): AdminUser | null {
  try {
    const raw = safeStorage.get(STORAGE_KEY)
    return raw ? (JSON.parse(raw).user as AdminUser) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(readStored)

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiLogin(email, password)
    safeStorage.set(STORAGE_KEY, JSON.stringify(res))
    setUser(res.user)
  }, [])

  const logout = useCallback(() => {
    safeStorage.remove(STORAGE_KEY)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
