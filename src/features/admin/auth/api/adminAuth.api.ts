import { AppError } from "../../../../core/errors/AppError"
import type { AdminUser } from "../types"


const DEMO_ADMIN = { email: "admin@centric.example", password: "centric-admin" }

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function signInAdmin(email: string, password: string): Promise<AdminUser> {
  await delay(500)

  if (email.trim().toLowerCase() !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) {
    throw new AppError("unauthorized", {
      messageKey: "errors.invalidCredentials",
      code: "invalid_credentials",
    })
  }

  return { email: DEMO_ADMIN.email }
}