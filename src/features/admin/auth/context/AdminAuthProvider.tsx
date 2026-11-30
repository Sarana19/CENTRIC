import { useCallback, useMemo, useState, type ReactNode } from "react"
import { signInAdmin } from "../api/adminAuth.api"
import type { AdminUser } from "../types"
import { AdminAuthContext } from "./AdminAuthContext"

const SESSION_KEY = "centric_admin_session"

function loadSession(): AdminUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    const email = (parsed as { email?: unknown } | null)?.email
    return typeof email === "string" ? { email } : null
  } catch {
    return null
  }
}

export default function AdminAuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [user, setUser] = useState<AdminUser | null>(loadSession)

  const signIn = useCallback(async (email: string, password: string) => {
    const admin = await signInAdmin(email, password)
    setUser(admin)
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(admin))
    } catch {
      //
    }
  }, [])

  const signOut = useCallback(() => {
    setUser(null)
    try {
      localStorage.removeItem(SESSION_KEY)
    } catch {
      //
    }
  }, [])

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut])

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}