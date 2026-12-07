import { Link } from "react-router-dom"
import ErrorScreen from "../components/ErrorScreen"
import { useLanguage } from "../hooks/useLanguage"
import { BTN_PRIMARY } from "../constants/styles"
import { ROUTES } from "../../app/routes/routes"
import { useDocumentMeta } from "../hooks/useDocumentMeta"

export default function NotFoundPage() {
  const { t } = useLanguage()
  useDocumentMeta({ title: t("errors.notFoundTitle"), noIndex: true })
  return (
    <ErrorScreen code="404" title={t("errors.notFoundTitle")} message={t("errors.notFoundText")}>
      <Link to={ROUTES.home} className={BTN_PRIMARY}>
        {t("errors.goHome")}
      </Link>
    </ErrorScreen>
  )
}