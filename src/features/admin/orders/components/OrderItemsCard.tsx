import { useLanguage } from "../../../../core/hooks/useLanguage";
import { formatPrice } from "../../../../core/utils/formatPrice";
import { formatPieces } from "../../../products/utils/productHelpers";
import type { Order } from "../types";

export default function OrderItemsCard({ order }: Readonly<{ order: Order }>) {
  const { t, language } = useLanguage();
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <section className="border border-line bg-card p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-label text-caption font-bold uppercase tracking-[0.15em] text-muted">
          {t("admin.orders.details.items")}
        </h2>
        <span className="bg-panel px-2 py-1 font-label text-caption font-bold">
          {count}
        </span>
      </div>

      <ul className="mt-4 divide-y divide-line">
        {order.items.map((item, index) => (
          <li
            key={`${item.packId}-${index}`}
            className="flex items-start justify-between gap-4 py-4"
          >
            {" "}
            <div className="min-w-0">
              <p className="font-heading text-body font-bold">
                {language === "ar" ? item.productNameAr : item.productNameEn}
              </p>
              <p className="mt-1 text-body-sm text-muted">
                {t("admin.orders.details.pack")}:{" "}
                {formatPieces(item.pieces, language)} ·{" "}
                {t("admin.orders.details.qty")}: {item.quantity}
              </p>
            </div>
            <p className="shrink-0 font-label text-label font-bold">
              {formatPrice(item.unitPrice * item.quantity, language)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
