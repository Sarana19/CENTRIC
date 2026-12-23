import { useEffect, useState, type FormEvent } from "react"
import { Loader2, Ticket, X } from "lucide-react"
import { BTN_OUTLINE, INPUT_CLASS } from "../../../core/constants/styles"
import { useLanguage } from "../../../core/hooks/useLanguage"
import type { TranslationKey } from "../../../core/l10n"
import { useDiscount } from "../hooks/useDiscount"
import DiscountLadder from "./DiscountLadder"


export default function DiscountCodeBox() {
  const { t } = useLanguage()
  const { code, ladder, isLoading, isError, apply, remove, refetch } = useDiscount()
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<TranslationKey | null>(null)


  const invalid = ladder?.status === "invalid"
  useEffect(() => {
    if (!invalid) return
    remove()
    setMessage("discount.errors.expired")
  }, [invalid, remove])

  async function handleApply(event: FormEvent) {
    event.preventDefault()
    if (pending) return

    setMessage(null)
    setPending(true)
    const result = await apply(input)
    setPending(false)

    if (result === "applied") {
      setInput("")
      return
    }
    setMessage(
      result === "empty"
        ? "discount.errors.empty"
        : result === "invalid"
          ? "discount.errors.invalid"
          : "discount.errors.network"
    )
  }


  if (code !== null && !invalid) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-body-sm">
            <Ticket size={16} className="text-primary" />
            <span className="text-muted">{t("discount.title")}</span>
            <span dir="ltr" className="font-label font-bold text-ink">
              {code}
            </span>
          </p>
          <button
            type="button"
            onClick={remove}
            className="flex items-center gap-1 font-label text-caption font-bold uppercase tracking-wider text-muted transition-colors hover:text-primary"
          >
            <X size={14} />
            {t("discount.remove")}
          </button>
        </div>

        {ladder && <DiscountLadder ladder={ladder} />}

        {isLoading && (
          <p className="flex items-center gap-2 text-body-sm text-muted">
            <Loader2 size={14} className="animate-spin" />
            {t("discount.checking")}
          </p>
        )}

        {isError && (
          <p role="alert" className="text-body-sm text-primary">
            {t("discount.errors.network")}{" "}
            <button
              type="button"
              onClick={() => void refetch()}
              className="font-label font-bold underline underline-offset-4"
            >
              {t("discount.retry")}
            </button>
          </p>
        )}
      </div>
    )
  }


  return (
    <form onSubmit={handleApply} noValidate className="flex flex-col gap-2">
      <label
        htmlFor="discount-code-input"
        className="font-label text-caption font-bold uppercase tracking-[0.12em] text-muted"
      >
        {t("discount.title")}
      </label>
      <div className="flex gap-2">
        <input
          id="discount-code-input"
          type="text"
          dir="ltr"
          value={input}
          maxLength={30}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={t("discount.placeholder")}
          onChange={(event) => setInput(event.target.value)}
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? "discount-code-error" : undefined}
          className={`${INPUT_CLASS} min-w-0 flex-1 uppercase`}
        />
        <button type="submit" disabled={pending} className={`${BTN_OUTLINE} shrink-0 gap-2`}>
          {pending && <Loader2 size={14} className="animate-spin" />}
          {pending ? t("discount.applying") : t("discount.apply")}
        </button>
      </div>

      {message && (
        <p id="discount-code-error" role="alert" className="text-body-sm text-primary">
          {t(message)}
        </p>
      )}
    </form>
  )
}