import { useRef, useState, type FormEvent } from "react"
import { Plus, Trash2 } from "lucide-react"
import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import FormField from "../../../../core/components/FormField"
import { BTN_OUTLINE, BTN_PRIMARY, INPUT_CLASS } from "../../../../core/constants/styles"
import { toAppError } from "../../../../core/errors/toAppError"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import DiscountLadder from "../../../discounts/components/DiscountLadder"
import type { DiscountKind } from "../../../discounts/types"
import ScheduleFields from "../../offers/components/ScheduleFields"
import { useUnsavedGuard } from "../../shared/hooks/useUnsavedGuard"
import { MAX_STEPS } from "../constants/discountCodes"
import type {
  DiscountCodeErrors,
  DiscountCodeFormValues,
  SaveDiscountCodeInput,
  StepFormRow,
} from "../types"
import { createStepRow, getMaxUsedStep, toPreviewLadder } from "../utils/discountCodeForm"
import { validateDiscountCode } from "../utils/validateDiscountCode"

interface DiscountCodeFormProps {
  readonly id?: string
  readonly initial: DiscountCodeFormValues
  readonly pending: boolean
  readonly error: unknown
  readonly onSubmit: (input: SaveDiscountCodeInput) => void
  readonly onCancel: () => void
}

const KINDS: readonly DiscountKind[] = ["percent", "fixed"]

export default function DiscountCodeForm({
  id,
  initial,
  pending,
  error,
  onSubmit,
  onCancel,
}: DiscountCodeFormProps) {
  const { t } = useLanguage()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<DiscountCodeErrors>({ stepRows: {} })
  const snapshot = useRef(JSON.stringify(initial))
  const isDirty = JSON.stringify(values) !== snapshot.current
  const guard = useUnsavedGuard(isDirty, onCancel)

  const isEdit = id !== undefined
  const maxUsed = getMaxUsedStep(values.steps)
  const preview = toPreviewLadder(values)

  function update(patch: Partial<DiscountCodeFormValues>) {
    setValues((prev) => ({ ...prev, ...patch }))
  }

  function updateRow(key: string, patch: Partial<StepFormRow>) {
    setValues((prev) => ({
      ...prev,
      steps: prev.steps.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    }))
    setErrors((prev) => {
      const stepRows = { ...prev.stepRows }
      delete stepRows[key]
      return { ...prev, stepRows }
    })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const result = validateDiscountCode(values)

    if (!result.valid) {
      setErrors(result.errors)
      return
    }
    setErrors({ stepRows: {} })
    onSubmit({ id, ...result.data })
  }

  const codeError = errors.code ? t(errors.code) : undefined
  const endsError = errors.endsAt ? t(errors.endsAt) : undefined

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 border border-line bg-card p-5 sm:p-6"
    >
      <h2 className="font-heading text-h4 font-bold">
        {t(isEdit ? "admin.discounts.editTitle" : "admin.discounts.addTitle")}
      </h2>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
        <div>
          <FormField id="discount-code-text" label={t("admin.discounts.code")} required error={codeError}>
            <input
              id="discount-code-text"
              type="text"
              dir="ltr"
              value={values.code}
              maxLength={30}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => update({ code: event.target.value })}
              aria-invalid={codeError ? true : undefined}
              className={`${INPUT_CLASS} uppercase`}
            />
          </FormField>
          <p className="mt-1.5 text-caption text-muted">{t("admin.discounts.codeHint")}</p>
        </div>

        <label className="flex items-center gap-2 text-body-sm sm:pt-8">
          <input
            type="checkbox"
            checked={values.isActive}
            onChange={(event) => update({ isActive: event.target.checked })}
            className="size-4 accent-primary"
          />
          {t("admin.discounts.active")}
        </label>
      </div>

      <ScheduleFields
        startsAt={values.startsAt}
        endsAt={values.endsAt}
        endsError={endsError}
        onChange={(patch) => update(patch)}
      />

      <fieldset>
        <legend className="font-label text-caption font-bold uppercase tracking-[0.12em] text-muted">
          {t("admin.discounts.stepsTitle")}
        </legend>
        <p className="mt-1 text-body-sm text-muted">{t("admin.discounts.stepsHint")}</p>

        <div className="mt-3 flex flex-col gap-3">
          {values.steps.map((row, index) => {
            const rowError = errors.stepRows[row.key]
            const locked = index < maxUsed
            const label = t("admin.discounts.stepLabel").replace("{{step}}", String(index + 1))

            return (
              <div key={row.key}>
                <div className="grid grid-cols-[auto_auto_1fr_auto] items-center gap-2">
                  <span className="grid size-10 place-items-center bg-panel font-label text-caption font-bold">
                    {index + 1}
                  </span>

                  <div role="group" aria-label={label} className="inline-flex border border-line">
                    {KINDS.map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        aria-pressed={row.kind === kind}
                        onClick={() => updateRow(row.key, { kind })}
                        className={`px-3 py-2.5 font-label text-label font-bold transition-colors ${
                          row.kind === kind ? "bg-ink text-white" : "bg-card text-muted hover:text-ink"
                        }`}
                      >
                        {t(`admin.discounts.${kind}`)}
                      </button>
                    ))}
                  </div>

                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    dir="ltr"
                    value={row.value}
                    placeholder={t("admin.discounts.valuePlaceholder")}
                    aria-label={label}
                    aria-invalid={rowError ? true : undefined}
                    onChange={(event) => updateRow(row.key, { value: event.target.value })}
                    className={INPUT_CLASS}
                  />

                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => update({ steps: values.steps.filter((item) => item.key !== row.key) })}
                    aria-label={t("admin.discounts.removeStep")}
                    className="grid size-10 place-items-center text-muted transition-colors hover:text-primary disabled:opacity-30 disabled:hover:text-muted"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {row.usedBy && (
                  <p className="mt-1 text-caption text-muted">
                    {t("admin.discounts.usedBy").replace("{{order}}", row.usedBy)}
                  </p>
                )}
                {rowError && (
                  <p role="alert" className="mt-1 text-body-sm text-primary">
                    {t(rowError)}
                  </p>
                )}
              </div>
            )
          })}
        </div>

        {errors.stepsGeneral && (
          <p role="alert" className="mt-2 text-body-sm text-primary">
            {t(errors.stepsGeneral)}
          </p>
        )}

        <button
          type="button"
          disabled={values.steps.length >= MAX_STEPS}
          onClick={() => update({ steps: [...values.steps, createStepRow()] })}
          className={`${BTN_OUTLINE} mt-3 gap-2`}
        >
          <Plus size={14} />
          {t("admin.discounts.addStep")}
        </button>
      </fieldset>

      {preview.steps.length > 0 && (
        <div>
          <p className="mb-2 font-label text-caption font-bold uppercase tracking-[0.12em] text-muted">
            {t("admin.discounts.preview")}
          </p>
          <div className="max-w-md">
            <DiscountLadder ladder={preview} />
          </div>
        </div>
      )}

      {error !== null && error !== undefined && (
        <p role="alert" className="text-body-sm text-primary">
          {t(toAppError(error).messageKey)}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className={BTN_PRIMARY}>
          {t(pending ? "admin.discounts.saving" : "admin.discounts.save")}
        </button>
        <button type="button" disabled={pending} onClick={guard.requestCancel} className={BTN_OUTLINE}>
          {t("admin.discounts.cancel")}
        </button>
      </div>

      <ConfirmDialog
        open={guard.dialogOpen}
        title={t("admin.discounts.discardDialog.title")}
        message={t("admin.discounts.discardDialog.message")}
        confirmLabel={t("admin.discounts.discardDialog.confirm")}
        cancelLabel={t("admin.discounts.discardDialog.keep")}
        onCancel={guard.keepEditing}
        onConfirm={guard.discard}
      />
    </form>
  )
}