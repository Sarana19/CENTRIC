import { Link } from "react-router-dom"
import { ShoppingBag } from "lucide-react"
import Container from "../../../core/components/Container"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { BTN_PRIMARY } from "../../../core/constants/styles"
import { ROUTES } from "../../../app/routes/routes"
import CartChangesNotice from "./CartChangesNotice"

export default function EmptyCart() {
  const { t } = useLanguage()

  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="mb-6 w-full max-w-xl empty:hidden">
  <CartChangesNotice />
</div>
      <ShoppingBag size={40} className="text-muted" />
      <h1 className="text-h3">{t("cart.empty.title")}</h1>
      <p className="max-w-sm text-body text-muted">{t("cart.empty.text")}</p>
      <Link to={ROUTES.shop} className={`${BTN_PRIMARY} mt-3`}>
        {t("cart.empty.cta")}
      </Link>
    </Container>
  )
}