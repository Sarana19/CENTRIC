import { Fragment } from "react"
import { useLanguage } from "../hooks/useLanguage"

const OPTIONS = [
  { code: "en", label: "EN" },
  { code: "ar", label: "AR" },
] as const

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  return (
    <div dir="ltr" className="flex items-center gap-2 font-label text-caption uppercase">
      {OPTIONS.map((opt, i) => (
        <Fragment key={opt.code}>
          {i > 0 && <span className="text-muted">/</span>}
          <button
            type="button"
            onClick={() => setLanguage(opt.code)}
            aria-pressed={language === opt.code}
            className={language === opt.code ? "font-bold text-ink" : "text-muted hover:text-ink"}
          >
            {opt.label}
          </button>
        </Fragment>
      ))}
    </div>
  )
}