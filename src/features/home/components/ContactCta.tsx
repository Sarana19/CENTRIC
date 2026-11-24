import { Link } from "react-router-dom"
import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { BTN_PRIMARY } from "../../../core/constants/styles"
import { ROUTES } from "../../../app/routes/routes"

export default function ContactCta() {
  const { t } = useLanguage()

  return (
    <section className="overflow-hidden bg-ink text-white">
      <Container className="flex flex-col items-start justify-between gap-6 py-14 lg:flex-row lg:items-center">
        <Reveal direction="start">
          <h2 className="text-h2">{t("home.cta.title")}</h2>
          <p className="mt-2 max-w-md text-body text-white/70">{t("home.cta.text")}</p>
        </Reveal>
        <Reveal direction="end">
          <Link to={ROUTES.contact} className={BTN_PRIMARY}>
            {t("home.cta.button")}
          </Link>
        </Reveal>
      </Container>
    </section>
  )
}