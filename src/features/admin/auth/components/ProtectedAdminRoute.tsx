import { Navigate, Outlet, useLocation } from "react-router-dom"
import PageLoader from "../../../../core/components/PageLoader"
import { ROUTES } from "../../../../app/routes/routes"
import { useAdminAuth } from "../hooks/useAdminAuth"

export default function ProtectedAdminRoute() {
  const { user, isLoading } = useAdminAuth()
  const location = useLocation()

  if (isLoading) return <PageLoader />

  if (!user) {
    return <Navigate to={ROUTES.adminLogin} replace state={{ from: location }} />
  }

  return <Outlet />
}