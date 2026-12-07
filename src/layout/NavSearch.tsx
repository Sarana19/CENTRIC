import { useEffect, useRef, useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { Search, X } from "lucide-react"
import Container from "../core/components/Container"
import { useLanguage } from "../core/hooks/useLanguage"
import { ROUTES } from "../app/routes/routes"

export default function NavSearch({ onClose }: Readonly<{ onClose: () => void }>) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const text = query.trim()
    navigate(text ? `${ROUTES.shop}?q=${encodeURIComponent(text)}` : ROUTES.shop)
    onClose()
  }

  return (
    <div className="absolute inset-x-0 top-full border-b border-line bg-card shadow-sm">
      <Container>
        <form role="search" onSubmit={handleSubmit} className="flex items-center gap-3 py-3">
          <Search size={18} className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("shop.searchPlaceholder")}
            aria-label={t("nav.search")}
            className="min-w-0 flex-1 bg-transparent py-2 text-body outline-none placeholder:text-muted"
          />
          <button
            type="submit"
            className="font-label text-label font-bold uppercase tracking-[0.12em] text-ink transition-colors hover:text-primary"
          >
            {t("common.search")}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="grid size-10 place-items-center text-muted transition-colors hover:text-ink"
          >
            <X size={18} />
          </button>
        </form>
      </Container>
    </div>
  )
}