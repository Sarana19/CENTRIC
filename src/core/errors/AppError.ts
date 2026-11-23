import type { TranslationKey } from "../l10n"

export type ErrorKind =
  | "network"
  | "notFound"
  | "unauthorized"
  | "forbidden"
  | "validation"
  | "conflict"
  | "server"
  | "unknown"

const DEFAULT_MESSAGE_KEYS: Record<ErrorKind, TranslationKey> = {
  network: "errors.network",
  notFound: "errors.notFound",
  unauthorized: "errors.unauthorized",
  forbidden: "errors.forbidden",
  validation: "errors.validation",
  conflict: "errors.conflict",
  server: "errors.server",
  unknown: "errors.unknown",
}

interface AppErrorOptions {
  messageKey?: TranslationKey
  code?: string
  original?: unknown
}

export class AppError extends Error {
  readonly kind: ErrorKind
  readonly messageKey: TranslationKey
  readonly code?: string
  readonly original?: unknown

  constructor(kind: ErrorKind, options: AppErrorOptions = {}) {
    super(options.code ?? kind)
    this.name = "AppError"
    this.kind = kind
    this.messageKey = options.messageKey ?? DEFAULT_MESSAGE_KEYS[kind]
    this.code = options.code
    this.original = options.original
  }
}