import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import SectionHeading from "../../../core/components/SectionHeading"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { useQuickAdd } from "../../cart/hooks/useQuickAdd"
import ProductGrid from "../../products/components/ProductGrid"
import ProductGridSkeleton from "../../products/components/ProductGridSkeleton"
import { useRelatedProducts } from "../../products/hooks/useRelatedProducts"
import type { Product } from "../../products/types"

export default function RelatedProducts({ product }: Readonly<{ product: Product }>) {
  const { t } = useLanguage()
  const quickAdd = useQuickAdd()
  const { data, isLoading, isError } = useRelatedProducts(product.id, product.category)

  // قسم مش أساسي: لو فشل أو فاضي منعرضوش
  if (isError || (data && data.length === 0)) return null

  return (
    <section className="bg-card py-12 lg:py-20">
      <Container>
        <Reveal direction="top">
          <SectionHeading
            title={t("product.related.title")}
            subtitle={t("product.related.subtitle")}
          />
        </Reveal>

        <div className="mt-10">
          {isLoading && <ProductGridSkeleton />}
          {data && <ProductGrid products={data} onQuickAdd={quickAdd} />}
        </div>
      </Container>
    </section>
  )
}