import Container from "../core/components/Container"
import Logo from "../core/components/Logo"
import SocialIcons from "../core/components/SocialIcons"
import { useLanguage } from "../core/hooks/useLanguage"

export default function Footer() {
  const { t } = useLanguage()
  const HEADING = "font-label text-caption font-bold uppercase tracking-[0.2em] text-muted"

  return (
    <footer className="border-t border-line bg-card">
      <Container className="flex flex-col gap-6 py-8 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3">
          <Logo className="text-xl" />
          <p className="font-label text-caption uppercase tracking-[0.2em] text-muted">
            {t("footer.tagline")} <br></br> © {new Date().getFullYear()} {t("footer.company")} {t("footer.rights")}
          </p>
        </div>
        <div>
          <p className={HEADING}>{t("contact.social")}</p>
          <SocialIcons className="mt-3" />
        </div>
      
      </Container>
    </footer>
  )
}