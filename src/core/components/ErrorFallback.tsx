import ErrorScreen from "./ErrorScreen";
import { useLanguage } from "../hooks/useLanguage";
import { BTN_OUTLINE, BTN_PRIMARY } from "../constants/styles";

export default function ErrorFallback() {
  const { t } = useLanguage();

  return (
    <ErrorScreen
      title={t("errors.genericTitle")}
      message={t("errors.genericText")}
    >
      <button
        type="button"
        onClick={() => window.location.reload()}
        className={BTN_PRIMARY}
      >
        {t("errors.reload")}
      </button>

      <a href="/" className={BTN_OUTLINE}>
        {t("errors.goHome")}
      </a>
    </ErrorScreen>
  );
}
