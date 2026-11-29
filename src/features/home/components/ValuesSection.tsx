import Container from "../../../core/components/Container"
import BrandPointItem from "../../../core/components/BrandPointItem"
import Reveal from "../../../core/components/Reveal"
import SectionHeading from "../../../core/components/SectionHeading"
import { useBrandPoints } from "../../../core/hooks/useBrandPoints"
import { useLanguage } from "../../../core/hooks/useLanguage"

export default function ValuesSection() {
  const { t } = useLanguage()
  const points = useBrandPoints()

  return (
    <section className="py-16 lg:py-24">
      <Container>
        <Reveal direction="top">
          <SectionHeading title={t("home.why.title")} subtitle={t("home.why.intro")} />
        </Reveal>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((point, i) => (
            <Reveal key={point.id} direction="bottom" delay={i * 100}>
              <BrandPointItem icon={point.icon} title={point.title} text={point.text} />
            </Reveal>
          ))}
        </div>

        <Reveal direction="bottom" className="mt-14 text-center">
          <p className="font-heading text-h4">{t("home.why.closing")}</p>
          <p className="mt-2 font-label text-caption uppercase tracking-[0.2em] text-muted">
            {t("common.appName")} – {t("nav.tagline")}
          </p>
        </Reveal>
      </Container>
    </section>
  )
}