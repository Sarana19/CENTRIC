import FormField from "../../../../core/components/FormField"
import { INPUT_CLASS } from "../../../../core/constants/styles"
import { useLanguage } from "../../../../core/hooks/useLanguage"

interface ScheduleFieldsProps {
  readonly startsAt: string
  readonly endsAt: string
  readonly endsError?: string
  readonly onChange: (patch: { startsAt?: string; endsAt?: string }) => void
}

export default function ScheduleFields({ startsAt, endsAt, endsError, onChange }: ScheduleFieldsProps) {
  const { t } = useLanguage()

  return (
    <fieldset>
      <legend className="font-label text-caption font-bold uppercase tracking-[0.12em] text-muted">
        {t("admin.offers.schedule.title")}
      </legend>
      <p className="mt-1 text-body-sm text-muted">{t("admin.offers.schedule.hint")}</p>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <FormField id="offer-startsAt" label={t("admin.offers.schedule.startsAt")}>
          <input
            id="offer-startsAt"
            type="datetime-local"
            value={startsAt}
            onChange={(e) => onChange({ startsAt: e.target.value })}
            className={INPUT_CLASS}
          />
        </FormField>

        <FormField id="offer-endsAt" label={t("admin.offers.schedule.endsAt")} error={endsError}>
          <input
            id="offer-endsAt"
            type="datetime-local"
            value={endsAt}
            onChange={(e) => onChange({ endsAt: e.target.value })}
            aria-invalid={endsError ? true : undefined}
            aria-describedby={endsError ? "offer-endsAt-error" : undefined}
            className={INPUT_CLASS}
          />
        </FormField>
      </div>
    </fieldset>
  )
}