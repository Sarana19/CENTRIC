import { useParams } from "react-router-dom"
import ErrorState from "../../../../core/components/ErrorState"
import { toAppError } from "../../../../core/errors/toAppError"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import NotFoundPage from "../../../../core/pages/NotFoundPage"
import AdminTableSkeleton from "../../shared/components/AdminTableSkeleton"
import ProductForm from "../components/ProductForm"
import { useAdminProduct } from "../hooks/useAdminProduct"
import { createEmptyForm, productToFormValues } from "../utils/productForm"

export default function AdminProductFormPage() {
  const { id } = useParams()
  const { t } = useLanguage()
  const { data, isLoading, isError, error, refetch } = useAdminProduct(id)

  if (!id) {
    return <ProductForm title={t("admin.products.form.addTitle")} initialValues={createEmptyForm()} />
  }

  if (isLoading) return <div className="border border-line bg-card"><AdminTableSkeleton rows={8} /></div>

  if (isError) {
    if (toAppError(error).kind === "notFound") return <NotFoundPage />
    return <ErrorState error={error} onRetry={() => refetch()} />
  }

  if (!data) return <NotFoundPage />

  return (
    <ProductForm
      key={data.id}
      title={t("admin.products.form.editTitle")}
      initialValues={productToFormValues(data)}
      productId={data.id}
      lastModified={data.updatedAt}
    />
  )
}