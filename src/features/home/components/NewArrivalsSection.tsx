import { Link } from "react-router-dom"
import Container from "../../../core/components/Container"
import ErrorState from "../../../core/components/ErrorState"
import Reveal from "../../../core/components/Reveal"
import SectionHeading from "../../../core/components/SectionHeading"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { ROUTES } from "../../../app/routes/routes"
import ProductGrid from "../../products/components/ProductGrid"
import ProductGridSkeleton from "../../products/components/ProductGridSkeleton"
import { useLatestProducts } from "../../products/hooks/useLatestProducts"
import { useQuickAdd } from "../../cart/hooks/useQuickAdd"

export default function NewArrivalsSection() {
  const { t } = useLanguage()
  const { data, isLoading, isError, error, refetch } = useLatestProducts(4)
  const quickAdd = useQuickAdd()
  return (
    <section className="bg-card py-16 lg:py-24">
      <Container>
        <Reveal direction="top">
          <SectionHeading
            title={t("home.newArrivals.title")}
            subtitle={t("home.newArrivals.subtitle")}
            action={
              <Link
                to={ROUTES.shop}
                className="font-label text-label uppercase tracking-[0.15em] text-ink underline-offset-4 hover:text-primary hover:underline"
              >
                {t("home.newArrivals.viewAll")}
              </Link>
            }
          />
        </Reveal>

        <div className="mt-10">
          {isLoading && <ProductGridSkeleton />}
          {isError && <ErrorState error={error} onRetry={() => refetch()} />}
          {data && <ProductGrid products={data} onQuickAdd={quickAdd} />}
        </div>
      </Container>
    </section>
  )
}