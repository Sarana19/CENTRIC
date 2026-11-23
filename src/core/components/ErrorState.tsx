import { AlertCircle } from "lucide-react"
import { toAppError } from "../errors/toAppError"
import { useLanguage } from "../hooks/useLanguage"
import { BTN_OUTLINE } from "../constants/styles"

interface ErrorStateProps {
  readonly error: unknown
  readonly onRetry?: () => void
  readonly className?: string
}

export default function ErrorState({ error, onRetry, className = "" }: ErrorStateProps) {
  const { t } = useLanguage()
  const appError = toAppError(error)

  return (
    <div
      role="alert"
      className={`flex flex-col items-center gap-3 border border-line bg-card px-6 py-10 text-center ${className}`}
    >
      <AlertCircle size={32} className="text-primary" />
      <p className="max-w-md text-body text-muted">{t(appError.messageKey)}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={BTN_OUTLINE}>
          {t("common.retry")}
        </button>
      )}
    </div>
  )
}