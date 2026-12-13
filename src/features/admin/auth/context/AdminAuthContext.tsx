import { createContext } from "react"
import type { AdminUser } from "../types"

export interface AdminAuthContextValue {
  user: AdminUser | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
}

export const AdminAuthContext = createContext<AdminAuthContextValue | null>(null)