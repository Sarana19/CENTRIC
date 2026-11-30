import { Navigate, Outlet, useLocation } from "react-router-dom"
import { ROUTES } from "../../../../app/routes/routes"
import { useAdminAuth } from "../hooks/useAdminAuth"

export default function ProtectedAdminRoute() {
  const { user } = useAdminAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to={ROUTES.adminLogin} replace state={{ from: location }} />
  }

  return <Outlet />
}