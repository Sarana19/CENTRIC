import { Check, Ticket } from "lucide-react"
import { useLanguage } from "../../../core/hooks/useLanguage"
import type { Language } from "../../../core/l10n"
import { formatMoney } from "../../../core/utils/formatPrice"
import type { DiscountLadder as Ladder, DiscountStep } from "../types"

interface DiscountLadderProps {
  readonly ladder: Ladder
}

const localize = (value: number, language: Language) =>
  new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-US").format(value)

const valueLabel = (step: DiscountStep, language: Language) =>
  step.kind === "percent" ? `${localize(step.value, language)}%` : formatMoney(step.value, language)

export default function DiscountLadder({ ladder }: DiscountLadderProps) {
  const { t, language } = useLanguage()
  const total = ladder.steps.length
  const left = ladder.steps.filter((item) => !item.used).length
  const current = ladder.steps.find((item) => item.step === ladder.currentStep)

  return (
    <div role="group" aria-label={t("discount.title")} className="flex flex-col gap-4">
      <div
        className={`coupon ticket-in relative overflow-hidden px-6 py-5 text-white ${
          current ? "coupon-live" : "coupon-over"
        }`}
      >
        <span aria-hidden="true" className="coupon-shine" />

        <div className="relative flex items-center gap-5">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-label text-caption font-bold uppercase tracking-[0.18em] text-white/75">
              <Ticket size={14} />
              {t(current ? "discount.ladder.yourDiscount" : "discount.ladder.overTitle")}
            </p>
            <p className="mt-1.5 text-body-sm font-medium leading-snug text-white">
              {current
                ? t("discount.ladder.position")
                    .replace("{{n}}", localize(current.step, language))
                    .replace("{{total}}", localize(total, language))
                : t("discount.ladder.exhausted")}
            </p>
          </div>

          {current && (
            <>
              <span aria-hidden="true" className="h-14 shrink-0 border-s-2 border-dashed border-white/45" />
              <p dir="ltr" className="coupon-number shrink-0 font-heading font-bold leading-none">
                {valueLabel(current, language)}
              </p>
            </>
          )}
        </div>
      </div>

      <ul className="grid grid-cols-3 gap-x-2 gap-y-4">
        {ladder.steps.map((item, index) => {
          const isCurrent = item.step === ladder.currentStep

          return (
            <li
              key={item.step}
              className="ticket-in"
              style={{ animationDelay: `${index * 90 + 200}ms` }}
            >
              <div className={`h-full ${isCurrent ? "chip-glow" : ""}`}>
                <div
                  className={`mini-ticket relative flex h-full flex-col items-center gap-1 px-2 pb-3 pt-3 text-center ${
                    isCurrent ? "bg-primary/10 text-ink" : item.used ? "bg-panel text-muted" : "bg-panel text-ink"
                  }`}
                >
                  <span className="font-label text-[0.65rem] font-bold uppercase tracking-wider text-muted">
                    {t("discount.ladder.turn").replace("{{n}}", localize(item.step, language))}
                  </span>
                  <span
                    dir="ltr"
                    className={`whitespace-nowrap font-heading text-h4 font-bold leading-none ${item.used ? "opacity-45" : ""}`}
                  >
                    {valueLabel(item, language)}
                  </span>
                  <span className="grid h-5 place-items-center">
                    {isCurrent && <span className="here-badge">{t("discount.ladder.here")}</span>}
                  </span>

                  {item.used && (
                    <span className="stamp" style={{ animationDelay: `${index * 90 + 550}ms` }}>
                      <Check size={11} strokeWidth={3} />
                      {t("discount.ladder.taken")}
                    </span>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <div>
        <p className="font-label text-caption font-bold uppercase tracking-wider text-ink">
          {t("discount.ladder.left")
            .replace("{{left}}", localize(left, language))
            .replace("{{total}}", localize(total, language))}
        </p>
        <div className="mt-1.5 h-1.5 overflow-hidden bg-line">
          <div
            className="meter-fill h-full bg-primary"
            style={{ width: `${total === 0 ? 0 : (left / total) * 100}%` }}
          />
        </div>
        <p className="mt-2 text-caption text-muted">{t("discount.ladder.hint")}</p>
      </div>
    </div>
  )
}