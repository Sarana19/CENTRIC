import { Link, useLocation, useParams } from "react-router-dom";
import { Check, MessageCircle } from "lucide-react";
import Container from "../../../core/components/Container";
import { CONTACT } from "../../../core/constants/contact";
import { BTN_OUTLINE, BTN_PRIMARY } from "../../../core/constants/styles";
import { useLanguage } from "../../../core/hooks/useLanguage";
import NotFoundPage from "../../../core/pages/NotFoundPage";
import { buildWhatsAppLink } from "../../../core/utils/whatsapp";
import { ROUTES } from "../../../app/routes/routes";
import { ORDER_NUMBER_PATTERN } from "../constants/checkout";
import { useDocumentMeta } from "../../../core/hooks/useDocumentMeta";
import { formatPrice } from "../../../core/utils/formatPrice";

export default function OrderConfirmedPage() {
  const { t, language } = useLanguage();
  const location = useLocation();
  const total = (location.state as { total?: number } | null)?.total;
  const { orderNumber } = useParams();
  useDocumentMeta({ title: t("checkout.confirmed.title"), noIndex: true });
  if (!orderNumber || !ORDER_NUMBER_PATTERN.test(orderNumber))
    return <NotFoundPage />;

  const whatsappLink = buildWhatsAppLink(
    CONTACT.whatsappNumber,
    t("checkout.confirmed.whatsappMessage").replace(
      "{{orderNumber}}",
      orderNumber,
    ),
  );

  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-3 py-16 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-primary text-white">
        <Check size={28} />
      </span>

      <h1 className="mt-2 text-h2">{t("checkout.confirmed.title")}</h1>

      <p className="font-label text-caption uppercase tracking-[0.2em] text-muted">
        {t("checkout.confirmed.number")}
      </p>
      <p dir="ltr" className="font-heading text-h2 font-bold">
        {orderNumber}
      </p>
      {typeof total === "number" && (
        <p className="mt-1 text-body">
          {t("checkout.confirmed.total")}:{" "}
          <span className="font-heading font-bold">
            {formatPrice(total, language)}
          </span>
        </p>
      )}
      <p className="max-w-md text-body text-muted">
        {t("checkout.confirmed.text")}
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-3">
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
  );
}
