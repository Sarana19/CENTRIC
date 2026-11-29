import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import SectionHeading from "../../../core/components/SectionHeading"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { CATEGORIES } from "../../products/constants/categories"
import CategoryCard from "./CategoryCard"

export default function CategoriesSection() {
  const { t } = useLanguage()

  return (
    <section id="categories" className="scroll-mt-[calc(var(--header-h)_+_1rem)].py-16 lg:py-24">
      <Container>
        <Reveal direction="top">
          <SectionHeading
            title={t("home.categories.title")}
            subtitle={t("home.categories.subtitle")}
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {CATEGORIES.map((category, i) => (
            <Reveal key={category.slug} direction="bottom" delay={i * 100}>
              <CategoryCard category={category} index={i + 1} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}