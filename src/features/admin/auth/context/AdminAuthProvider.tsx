import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react"
import {
  getAdminSession,
  onAdminAuthChange,
  signInAdmin,
  signOutAdmin,
} from "../api/adminAuth.api"
import type { AdminUser } from "../types"
import { AdminAuthContext } from "./AdminAuthContext"

export default function AdminAuthProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true

    
    void getAdminSession().then((admin) => {
      if (!active) return
      setUser(admin)
      setIsLoading(false)
    })

    const unsubscribe = onAdminAuthChange((admin) => {
      if (active) setUser(admin)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    setUser(await signInAdmin(email, password))
  }, [])

  const signOut = useCallback(() => {
    setUser(null)
    void signOutAdmin()
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, signIn, signOut }),
    [user, isLoading, signIn, signOut]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}