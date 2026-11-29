import BrandPointItem from "../../../core/components/BrandPointItem"
import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import SectionHeading from "../../../core/components/SectionHeading"
import { useBrandPoints } from "../../../core/hooks/useBrandPoints"
import { useLanguage } from "../../../core/hooks/useLanguage"

export default function ProductSpecs() {
  const { t } = useLanguage()
  const points = useBrandPoints().filter((point) => point.onProductPage)

  return (
    <section className="border-t border-line py-12 lg:py-16">
      <Container>
        <Reveal direction="top">
          <SectionHeading title={t("product.details.title")} />
        </Reveal>

        <div className="mt-8 grid gap-8 sm:grid-cols-3">
          {points.map((point, i) => (
            <Reveal key={point.id} direction="bottom" delay={i * 100}>
              <BrandPointItem icon={point.icon} title={point.title} text={point.text} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}