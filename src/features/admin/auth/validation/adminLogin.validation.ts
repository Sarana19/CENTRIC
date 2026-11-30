import type { TranslationKey } from "../../../../core/l10n"

export interface LoginErrors {
  email?: TranslationKey
  password?: TranslationKey
}

interface LoginValues {
  email: string
  password: string
}

export function validateAdminLogin(values: LoginValues): LoginErrors {
  const errors: LoginErrors = {}

  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "admin.login.errors.email"
  }

  if (!values.password) {
    errors.password = "admin.login.errors.password"
  }

  return errors
}