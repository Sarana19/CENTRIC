import Container from "../core/components/Container"
import Logo from "../core/components/Logo"
import { useLanguage } from "../core/hooks/useLanguage"

export default function Footer() {
  const { t } = useLanguage()

  return (
    <footer className="border-t border-line bg-card">
      <Container className="flex flex-col gap-6 py-8 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3">
          <Logo className="text-xl" />
          <p className="font-label text-caption uppercase tracking-[0.2em] text-muted">
            {t("footer.tagline")}
          </p>
        </div>
        <p className="font-label text-caption uppercase tracking-wider text-muted">
          © {new Date().getFullYear()} {t("footer.company")} {t("footer.rights")}
        </p>
      </Container>
    </footer>
  )
}