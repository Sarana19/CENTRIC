import type { Session } from "@supabase/supabase-js"
import { AppError } from "../../../../core/errors/AppError"
import { toAppError } from "../../../../core/errors/toAppError"
import { supabase } from "../../../../core/supabase/client"
import type { AdminUser } from "../types"

export const toAdminUser = (session: Session | null): AdminUser | null =>
  session?.user.app_metadata?.role === "admin" ? { email: session.user.email ?? "" } : null

export async function signInAdmin(email: string, password: string): Promise<AdminUser> {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw toAppError(error)

  const admin = toAdminUser(data.session)
  if (!admin) {
  
    await supabase.auth.signOut()
    throw new AppError("forbidden")
  }
  return admin
}

export async function getAdminSession(): Promise<AdminUser | null> {
  const { data } = await supabase.auth.getSession()
  return toAdminUser(data.session)
}

export const signOutAdmin = () => supabase.auth.signOut()

export function onAdminAuthChange(callback: (user: AdminUser | null) => void) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(toAdminUser(session))
  })
  return () => data.subscription.unsubscribe()
}