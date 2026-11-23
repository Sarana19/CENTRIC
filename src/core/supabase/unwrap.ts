import { AppError } from "../errors/AppError"
import { toAppError } from "../errors/toAppError"

interface ErrorLike {
  message: string
  code?: string
  status?: number
}

interface SupabaseResponse<T> {
  data: T | null
  error: ErrorLike | null
  status?: number
}

function raise({ error, status }: { error: ErrorLike; status?: number }): never {
  throw toAppError({ message: error.message, code: error.code, status: status ?? error.status })
}
//for select: throws AppError if error exists or data is null, otherwise returns data
export function unwrap<T>(res: SupabaseResponse<T>): T {
  if (res.error) raise({ error: res.error, status: res.status })
  if (res.data === null) throw new AppError("notFound")
  return res.data
}

//for insert/update/delete:throws AppError if error exists, otherwise returns void
export function assertOk(res: Pick<SupabaseResponse<unknown>, "error" | "status">): void {
  if (res.error) raise({ error: res.error, status: res.status })
}