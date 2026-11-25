import { Link } from "react-router-dom"
import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import SectionHeading from "../../../core/components/SectionHeading"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { ROUTES } from "../../../app/routes/routes"
import ProductCard from "../../products/components/ProductCard"
import { FEATURED_PRODUCTS } from "../data/featuredProducts"

export default function FeaturedSection() {
  const { t } = useLanguage()

  return (
    <section className="bg-card py-16 lg:py-24">
      <Container>
        <Reveal direction="top">
          <SectionHeading
            title={t("home.featured.title")}
            subtitle={t("home.featured.subtitle")}
            action={
              <Link
                to={ROUTES.shop}
                className="font-label text-label uppercase tracking-[0.15em] text-ink underline-offset-4 hover:text-primary hover:underline"
              >
                {t("home.featured.viewAll")}
              </Link>
            }
          />
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 lg:grid-cols-4">
          {FEATURED_PRODUCTS.map((product, i) => (
            <Reveal key={product.id} direction="bottom" delay={i * 100}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}