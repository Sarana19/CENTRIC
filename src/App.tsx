import Container from "./core/components/Container"
import LanguageSwitcher from "./core/components/LanguageSwitcher"
import { useLanguage } from "./core/hooks/useLanguage"

export default function App() {
  const { t } = useLanguage()

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between">
        <h1>{t("common.appName")}</h1>
        <LanguageSwitcher />
      </div>
      <p className="text-body ms-4 mt-4">{t("nav.shop")}</p>
    </Container>
  )
}