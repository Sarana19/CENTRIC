import { Check, Pencil, Trash2 } from "lucide-react"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import type { Language } from "../../../../core/l10n"
import { formatMoney } from "../../../../core/utils/formatPrice"
import ScheduleBadge from "../../offers/components/ScheduleBadge"
import type { AdminDiscountCode, AdminDiscountStep } from "../types"

interface DiscountCodeCardProps {
  readonly code: AdminDiscountCode
  readonly onEdit: () => void
  readonly onDelete: () => void
}

const stepLabel = (step: AdminDiscountStep, language: Language) =>
  step.kind === "percent" ? `${step.value}%` : formatMoney(step.value, language)

export default function DiscountCodeCard({ code, onEdit, onDelete }: DiscountCodeCardProps) {
  const { t, language } = useLanguage()
  const used = code.steps.filter((step) => step.orderNumber !== null).length

  return (
    <article className="border border-line bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 dir="ltr" className="font-heading text-h4 font-bold">
            {code.code}
          </h2>
          <ScheduleBadge startsAt={code.startsAt} endsAt={code.endsAt} />
          {!code.isActive && (
            <span className="inline-block bg-panel px-2 py-1 font-label text-caption font-bold uppercase tracking-wider text-muted">
              {t("admin.discounts.inactive")}
            </span>
          )}
        </div>

        <div className="flex gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={t("admin.discounts.edit")}
            className="grid size-10 place-items-center text-muted transition-colors hover:text-ink"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={t("admin.discounts.delete")}
            className="grid size-10 place-items-center text-muted transition-colors hover:text-primary"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <p className="mt-3 text-body-sm text-muted">
        {t("admin.discounts.usedOf")
          .replace("{{used}}", String(used))
          .replace("{{total}}", String(code.steps.length))}
        {" · "}
        {t("admin.discounts.discountGiven")}: {formatMoney(code.discountTotal, language)}
      </p>

      <ul className="mt-4 flex flex-wrap gap-2">
        {code.steps.map((step) => (
          <li
            key={step.step}
            className={`flex min-w-20 flex-col items-center gap-0.5 border px-3 py-2 text-center ${
              step.orderNumber ? "border-line bg-panel text-muted" : "border-dashed border-line text-ink"
            }`}
          >
            <span dir="ltr" className="flex items-center gap-1 font-heading text-body font-bold">
              {step.orderNumber && <Check size={12} />}
              {stepLabel(step, language)}
            </span>
            <span dir="ltr" className="text-caption">
              {step.orderNumber ?? `#${step.step}`}
            </span>
          </li>
        ))}
      </ul>
    </article>
  )
}