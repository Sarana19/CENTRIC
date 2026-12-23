import { Link, useLocation, useParams } from "react-router-dom"
import { Camera, Check, Copy, MessageCircle } from "lucide-react"
import Container from "../../../core/components/Container"
import { CONTACT } from "../../../core/constants/contact"
import { BTN_OUTLINE, BTN_PRIMARY } from "../../../core/constants/styles"
import { useCopyToClipboard } from "../../../core/hooks/useCopyToClipboard"
import { useDocumentMeta } from "../../../core/hooks/useDocumentMeta"
import { useLanguage } from "../../../core/hooks/useLanguage"
import NotFoundPage from "../../../core/pages/NotFoundPage"
import { formatMoney } from "../../../core/utils/formatPrice"
import { buildWhatsAppLink } from "../../../core/utils/whatsapp"
import { ROUTES } from "../../../app/routes/routes"
import { ORDER_NUMBER_PATTERN } from "../constants/checkout"

export default function OrderConfirmedPage() {
  const { t, language } = useLanguage()
  const { orderNumber } = useParams()
  const location = useLocation()
  const { copied, copy } = useCopyToClipboard()

  useDocumentMeta({ title: t("checkout.confirmed.title"), noIndex: true })

  if (!orderNumber || !ORDER_NUMBER_PATTERN.test(orderNumber)) return <NotFoundPage />
  
const state = location.state as {
  total?: number
  discountAmount?: number
  discountCode?: string | null
} | null
const total = state?.total
const saved = state?.discountAmount ?? 0

  const whatsappLink = buildWhatsAppLink(
    CONTACT.whatsappNumber,
    t("checkout.confirmed.whatsappMessage").replace("{{orderNumber}}", orderNumber)
  )

return (
  <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-3 py-5 text-center">
    <span className="grid size-14 place-items-center rounded-full bg-primary text-white">
      <Check size={35} />
    </span>

    <h1 className="text-h2">{t("checkout.confirmed.title")}</h1>

    <div className="w-full max-w-sm border border-line bg-card p-4">
      <p className="font-label text-caption uppercase tracking-[0.2em] text-muted">
        {t("checkout.confirmed.number")}
      </p>

      <p dir="ltr" className="mt-1 font-heading text-h2 font-bold">
        {orderNumber}
      </p>

      {typeof total === "number" && (
        <p className="mt-1 text-body">
          {t("checkout.confirmed.total")}:{" "}
          <span className="font-heading font-bold">
            {formatMoney(total, language)}
          </span>
        </p>
      )}
      {saved > 0 && state?.discountCode && (
  <p className="mt-1 text-body-sm text-primary">
    {t("discount.saved")
      .replace("{{amount}}", formatMoney(saved, language))
      .replace("{{code}}", state.discountCode)}
  </p>
)}

      <button
        type="button"
        onClick={() => copy(orderNumber)}
        className={`${BTN_OUTLINE} mt-3 w-full gap-2`}
      >
        {copied ? <Check size={16} /> : <Copy size={16} />}
        <span aria-live="polite">
          {copied
            ? t("checkout.confirmed.copied")
            : t("checkout.confirmed.copy")}
        </span>
      </button>
    </div>

    <p className="flex max-w-md items-start gap-2 bg-panel px-3 py-2 text-start text-body-sm text-ink">
      <Camera size={18} className="mt-0.5 shrink-0 text-primary" />
      {t("checkout.confirmed.keepNote")}
    </p>

    <p className="max-w-md text-body-sm text-muted">
      {t("checkout.confirmed.text")}
    </p>

    <div className="flex flex-wrap justify-center gap-3 pt-1">
      <Link to={ROUTES.shop} className={BTN_PRIMARY}>
        {t("checkout.confirmed.continue")}
      </Link>

      <a
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className={`${BTN_OUTLINE} gap-2`}
      >
        <MessageCircle size={16} />
        {t("checkout.confirmed.whatsapp")}
      </a>
    </div>
  </Container>
)
}