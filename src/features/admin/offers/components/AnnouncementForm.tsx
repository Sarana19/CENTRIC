import { useRef, useState, type FormEvent } from "react"
import { Loader2 } from "lucide-react"
import FormField from "../../../../core/components/FormField"
import { BTN_OUTLINE, BTN_PRIMARY, INPUT_CLASS } from "../../../../core/constants/styles"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { MAX_TEXT } from "../constants/offers"
import type { AnnouncementErrors, AnnouncementFormValues, SaveAnnouncementInput } from "../types"
import { validateAnnouncement } from "../utils/validateOffers"
import ScheduleFields from "./ScheduleFields"

import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import { useUnsavedGuard } from "../../shared/hooks/useUnsavedGuard"
interface AnnouncementFormProps {
  readonly title: string
  readonly initial: AnnouncementFormValues
  readonly pending: boolean
  readonly errorMessage: string | null
  readonly onCancel: () => void
  readonly onSave: (data: Omit<SaveAnnouncementInput, "id">) => void
}

const FIELD_ORDER: (keyof AnnouncementFormValues)[] = ["textEn", "textAr", "endsAt"]

export default function AnnouncementForm({
  title,
  initial,
  pending,
  errorMessage,
  onCancel,
  onSave,
}: AnnouncementFormProps) {
  const { t, language } = useLanguage()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<AnnouncementErrors>({})
const snapshot = useRef(JSON.stringify(initial))
const isDirty = JSON.stringify(values) !== snapshot.current
const guard = useUnsavedGuard(isDirty, onCancel)
  function update(patch: Partial<AnnouncementFormValues>) {
    setValues((prev) => ({ ...prev, ...patch }))
    setErrors((prev) => {
      const next = { ...prev }
      for (const key of Object.keys(patch) as (keyof AnnouncementFormValues)[]) next[key] = undefined
      return next
    })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (pending) return

    const result = validateAnnouncement(values)
    if (!result.valid) {
      setErrors(result.errors)
      const first = FIELD_ORDER.find((key) => result.errors[key])
      if (first) requestAnimationFrame(() => document.getElementById(`offer-${first}`)?.focus())
      return
    }

    setErrors({})
    onSave(result.data)
  }

  const err = (key: keyof AnnouncementFormValues) => (errors[key] ? t(errors[key]) : undefined)
  const aria = (key: keyof AnnouncementFormValues) => ({
    id: `offer-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `offer-${key}-error` : undefined,
  })

  const previewText =
    language === "ar" ? values.textAr || values.textEn : values.textEn || values.textAr

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6 border border-line bg-card p-6">
      <h2 className="text-h4">{title}</h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="offer-textEn" label={t("admin.offers.messages.textEn")} required error={err("textEn")}>
          <input
            {...aria("textEn")}
            type="text"
            maxLength={MAX_TEXT}
            value={values.textEn}
            onChange={(e) => update({ textEn: e.target.value })}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField id="offer-textAr" label={t("admin.offers.messages.textAr")} required error={err("textAr")}>
          <input
            {...aria("textAr")}
            type="text"
            dir="rtl"
            maxLength={MAX_TEXT}
            value={values.textAr}
            onChange={(e) => update({ textAr: e.target.value })}
            className={INPUT_CLASS}
          />
        </FormField>
      </div>
      <p className="-mt-3 text-caption text-muted">{t("admin.offers.messages.hint")}</p>

      <div>
        <p className="font-label text-caption font-bold uppercase tracking-[0.12em] text-muted">
          {t("admin.offers.messages.preview")}
        </p>
        <div className="mt-2 flex h-8 items-center overflow-hidden whitespace-nowrap bg-ink px-4 font-label text-caption uppercase tracking-[0.15em] text-white">
          {previewText || "…"}
        </div>
      </div>

      <ScheduleFields
        startsAt={values.startsAt}
        endsAt={values.endsAt}
        endsError={err("endsAt")}
        onChange={update}
      />

      {errorMessage && (
        <p role="alert" className="border border-primary bg-primary/5 p-3 text-body-sm text-primary">
          {errorMessage}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button type="button" onClick={guard.requestCancel} disabled={pending} className={BTN_OUTLINE}>
          {t("admin.offers.cancel")}
        </button>
        <button
          type="submit"
          disabled={pending}
          className={`${BTN_PRIMARY} gap-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-primary`}
        >
          {pending && <Loader2 size={16} className="animate-spin" />}
          {pending ? t("admin.offers.saving") : t("admin.offers.save")}
        </button>
      </div>
      <ConfirmDialog
  open={guard.dialogOpen}
  title={t("admin.offers.discardDialog.title")}
  message={t("admin.offers.discardDialog.message")}
  confirmLabel={t("admin.offers.discardDialog.confirm")}
  cancelLabel={t("admin.offers.discardDialog.keep")}
  onCancel={guard.keepEditing}
  onConfirm={guard.discard}
/>
    </form>
  )
}