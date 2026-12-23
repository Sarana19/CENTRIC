import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Banknote } from "lucide-react";
import { useLanguage } from "../../../core/hooks/useLanguage";
import { useShippingText } from "../../../core/hooks/useShippingText";
import { BTN_PRIMARY } from "../../../core/constants/styles";
import { ROUTES } from "../../../app/routes/routes";
import ShippingPrice from "../../../core/components/ShippingPrice";
import { formatMoney } from "../../../core/utils/formatPrice";
import DiscountCodeBox from "../../discounts/components/DiscountCodeBox";
import { useOrderTotals } from "../../discounts/hooks/useOrderTotals";

interface CartSummaryProps {
  readonly subtotal: number;
}

export default function CartSummary({ subtotal }: CartSummaryProps) {
  const { t, language } = useLanguage();
  const shipping = useShippingText();
  const totals = useOrderTotals(subtotal);

  return (
    <div className="lg:sticky lg:top-[calc(var(--header-h)_+_1.5rem)].">
      <aside className="border border-line bg-card p-6">
        <h2 className="text-h4 uppercase">{t("cart.summary.title")}</h2>
        
        <dl className="mt-5 space-y-3 text-body-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t("cart.summary.subtotal")}</dt>
            <dd>{formatMoney(subtotal, language)}</dd>
          </div>
          {totals.discount > 0 && (
            <div className="flex justify-between gap-4 text-primary">
              <dt>
                {t("discount.row")}{" "}
                <span dir="ltr" className="font-label font-bold">
                  {totals.discountCode}
                </span>
              </dt>
              <dd>−{formatMoney(totals.discount, language)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t("cart.summary.shipping")}</dt>
            <dd className="text-end">
              <ShippingPrice />
              <span className="block text-caption text-muted">
                {shipping.areas}
              </span>
            </dd>
          </div>
        </dl>
<div className="mt-5">
          <DiscountCodeBox />
        </div>
        <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-line pt-5">
          <span className="font-label text-label uppercase tracking-wider">
            {t("cart.summary.total")}
          </span>
          <span className="font-heading text-h3 font-bold">
            {formatMoney(totals.total, language)}
          </span>
        </div>

        <div className="mt-6 hidden lg:block">
          <Link to={ROUTES.checkout} className={`${BTN_PRIMARY} w-full gap-2`}>
            {t("cart.summary.checkout")}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>

        <p className="mt-5 flex items-center gap-2 text-body-sm text-muted">
          <Banknote size={16} />
          {t("cart.summary.cod")}
        </p>
      </aside>

      <Link
        to={ROUTES.shop}
        className="mt-4 inline-flex items-center gap-2 font-label text-label uppercase tracking-[0.12em] text-ink underline-offset-4 hover:text-primary hover:underline"
      >
        <ArrowLeft size={14} className="rtl:rotate-180" />
        {t("cart.summary.continue")}
      </Link>
    </div>
  );
}
