import { Link } from "react-router-dom"
import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import SafeImage from "../../../core/components/SafeImage"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { BTN_OUTLINE, BTN_PRIMARY } from "../../../core/constants/styles"
import { ROUTES } from "../../../app/routes/routes"
import { useShippingText } from "../../../core/hooks/useShippingText"
import { Truck } from "lucide-react"
import { IMAGE_ASPECT_CLASS } from "../../../core/constants/images"
export default function Hero() {
  const { t } = useLanguage()
  const shipping = useShippingText()
  return (
    <section className="overflow-hidden">
      <Container className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-15">
        <div className="flex flex-col items-start gap-6 mb-40 ">
          <Reveal direction="top">
            <p className="flex items-center gap-3 font-label text-caption uppercase tracking-[0.2em] text-muted">
              <span className="h-0.5 w-10 bg-primary" />
              {t("home.hero.eyebrow")}
            </p>
          </Reveal>

          <Reveal direction="top" delay={100} >
            <h1 className="text-display">
              {t("home.hero.titleLead")}{" "}
              <span className="text-primary">{t("home.hero.titleAccent")}</span>
            </h1>
          </Reveal>

          <Reveal direction="top" delay={200}>
            <p className="max-w-md text-body-lg text-muted">{t("home.hero.subtitle")}</p>
          </Reveal>

          <Reveal direction="top" delay={300} className="flex flex-wrap gap-3">
            <Link to={ROUTES.shop} className={BTN_PRIMARY}>
              {t("home.hero.cta")}
            </Link>
            <a href="#categories" className={BTN_OUTLINE}>
              {t("home.hero.secondary")}
            </a>
          </Reveal>
          <Reveal direction="top" delay={400}>
  <p className="flex items-center gap-2 font-label text-label text-ink">
    <Truck size={18} className="text-primary" />
    {shipping.cheapest} · {shipping.price}
  </p>
</Reveal>
        </div>

        <Reveal direction="end" delay={150}>
          <SafeImage
            src="/images/hero/hero.jpg"
            alt={t("common.appName")}
            loading="eager"
            className={`${IMAGE_ASPECT_CLASS} w-full object-cover`}
          />
        </Reveal>
      </Container>
    </section>
  )
}