import { Link } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { BTN_PRIMARY } from "../../../core/constants/styles";
import { useLanguage } from "../../../core/hooks/useLanguage";
import { useShippingText } from "../../../core/hooks/useShippingText";
import { formatPrice } from "../../../core/utils/formatPrice";
import { ROUTES } from "../../../app/routes/routes";
import type { CartItem } from "../../cart/types";
import { formatPieces } from "../../products/utils/productHelpers";
import { CHECKOUT_FORM_ID } from "../constants/checkout";
import ShippingPrice from "../../../core/components/ShippingPrice";
import { formatMoney } from "../../../core/utils/formatPrice";
import DiscountCodeBox from "../../discounts/components/DiscountCodeBox";
import { useOrderTotals } from "../../discounts/hooks/useOrderTotals";
interface OrderBagProps {
  readonly items: readonly CartItem[];
  readonly count: number;
  readonly subtotal: number;
  readonly isPending: boolean;
  readonly errorMessage: string | null;
}

export default function OrderBag({
  items,
  count,
  subtotal,
  isPending,
  errorMessage,
}: OrderBagProps) {
  const { t, language } = useLanguage();
  const shipping = useShippingText();
  const totals = useOrderTotals(subtotal);
  const countLabel =
    count === 1 ? t("cart.itemOne") : `${count} ${t("cart.itemMany")}`;

  return (
    <aside className="border border-line bg-card p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-h4 uppercase">{t("checkout.bag.title")}</h2>
        <span className="font-label text-caption uppercase tracking-wider text-muted">
          {countLabel}
        </span>
      </div>

      <ul className="mt-5 divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li
            key={item.packId}
            className="flex items-start justify-between gap-4 py-3"
          >
            <div className="min-w-0">
              <p className="text-body-sm font-medium">
                {language === "ar" ? item.nameAr : item.nameEn}
              </p>
              <p className="text-caption text-muted">
                {formatPieces(item.pieces, language)} × {item.quantity}
              </p>
            </div>
            <p className="shrink-0 font-label text-label">
              {formatPrice(item.price * item.quantity, language)}
            </p>
          </li>
        ))}
      </ul>
      
      <dl className="mt-4 space-y-2 text-body-sm">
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
      <div className="mt-4 flex items-end justify-between gap-4 border-t border-line pt-4">
        <div>
          <p className="font-label text-label font-bold uppercase tracking-wider">
            {t("checkout.bag.totalPayable")}
          </p>
          <p className="mt-0.5 font-label text-caption uppercase tracking-wider text-primary">
            {t("checkout.bag.cashOnArrival")}
          </p>
        </div>
        <p className="font-heading text-h3 font-bold">
          {formatMoney(totals.total, language)}
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 border border-primary bg-primary/5 p-3 text-body-sm"
        >
          <p className="text-primary">{errorMessage}</p>
          <Link
            to={ROUTES.cart}
            className="mt-1 inline-block font-label text-label uppercase tracking-[0.12em] text-ink underline underline-offset-4 hover:text-primary"
          >
            {t("checkout.bag.backToCart")}
          </Link>
        </div>
      )}

      <button
        type="submit"
        form={CHECKOUT_FORM_ID}
        disabled={isPending}
        className={`${BTN_PRIMARY} mt-5 w-full gap-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-primary`}
      >
        {isPending ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {t("checkout.bag.placing")}
          </>
        ) : (
          <>
            {t("checkout.bag.placeOrder")}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </>
        )}
      </button>

      <p className="mt-4 text-center text-caption text-muted">
        {t("checkout.bag.inspect")}
      </p>
    </aside>
  );
}
