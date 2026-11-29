import { useParams } from "react-router-dom"
import Container from "../../../core/components/Container"
import ErrorState from "../../../core/components/ErrorState"
import { toAppError } from "../../../core/errors/toAppError"
import NotFoundPage from "../../../core/pages/NotFoundPage"
import { useProduct } from "../../products/hooks/useProduct"
import ProductDetailsSkeleton from "../components/ProductDetailsSkeleton"
import ProductDetailsView from "../components/ProductDetailsView"

export default function ProductDetailsPage() {
  const { id } = useParams()
  const { data, isLoading, isError, error, refetch } = useProduct(id)

  if (isLoading) return <ProductDetailsSkeleton />

  if (isError) {
    if (toAppError(error).kind === "notFound") return <NotFoundPage />
    return (
      <Container className="py-16">
        <ErrorState error={error} onRetry={() => refetch()} />
      </Container>
    )
  }

  if (!data) return <NotFoundPage />
  return <ProductDetailsView key={data.id} product={data} />
}