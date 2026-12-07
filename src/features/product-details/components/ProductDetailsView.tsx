import Breadcrumbs, { type Crumb } from "../../../core/components/Breadcrumbs"
import Container from "../../../core/components/Container"
import Reveal from "../../../core/components/Reveal"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { ROUTES } from "../../../app/routes/routes"
import { CATEGORIES } from "../../products/constants/categories"
import type { Product } from "../../products/types"
import { getGallery } from "../../products/utils/productHelpers"
import AddToCartPanel from "./AddToCartPanel"
import ProductGallery from "./ProductGallery"
import ProductInfo from "./ProductInfo"
import { usePackSelection } from "../hooks/usePackSelection"
import ProductSpecs from "./ProductSpecs"
import RelatedProducts from "./RelatedProducts"
import { useDocumentMeta } from "../../../core/hooks/useDocumentMeta"

export default function ProductDetailsView({ product }: Readonly<{ product: Product }>) {
  const { t, language } = useLanguage()
  const name = language === "ar" ? product.nameAr : product.nameEn
  useDocumentMeta({ title: name, description: language === "ar" ? product.descriptionAr : product.descriptionEn })
  const category = CATEGORIES.find((c) => c.slug === product.category)
  const selection = usePackSelection(product)
  const crumbs: Crumb[] = [
    { label: t("nav.shop"), to: ROUTES.shop },
    ...(category
      ? [{ label: t(category.labelKey), to: `${ROUTES.shop}?category=${category.slug}` }]
      : []),
    { label: name },
  ]

  return (
    <>
    <section className="overflow-x-clip py-4 lg:py-10">
  <Container>
    <Breadcrumbs items={crumbs} />

    <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
      <Reveal direction="start">
        <ProductGallery images={getGallery(product)} alt={name} />
      </Reveal>

      <Reveal direction="end" delay={100}>
  <div className="flex flex-col gap-5">
    <ProductInfo product={product} pack={selection.pack} />
    <AddToCartPanel product={product} selection={selection} />
  </div>
</Reveal>
    </div>
  </Container>
</section>
<ProductSpecs />
<RelatedProducts product={product} />
</>
  )
}