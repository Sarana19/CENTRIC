import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import SectionHeading from "../../../core/components/SectionHeading"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { VALUES } from "../data/values"
import ValueItem from "./ValueItem"

export default function ValuesSection() {
  const { t } = useLanguage()

  return (
    <section className="py-16 lg:py-24">
      <Container>
        <Reveal direction="top">
          <SectionHeading title={t("home.values.title")} />
        </Reveal>

        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value, i) => (
            <Reveal key={value.titleKey} direction="bottom" delay={i * 100}>
              <ValueItem icon={value.icon} title={t(value.titleKey)} text={t(value.textKey)} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}