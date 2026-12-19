import Container from "../../../core/components/Container";
import Reveal from "../../../core/components/Reveal";
import { useDocumentMeta } from "../../../core/hooks/useDocumentMeta";
import { useLanguage } from "../../../core/hooks/useLanguage";
import CartChangesNotice from "../components/CartChangesNotice";
import CartItemRow from "../components/CartItemRow";
import CartSummary from "../components/CartSummary";
import EmptyCart from "../components/EmptyCart";
import MobileCheckoutBar from "../components/MobileCheckoutBar";
import { useCart } from "../hooks/useCart";
import { useCartSync } from "../hooks/useCartSync";
import { getMaxQuantity } from "../utils/cartStock";

export default function CartPage() {
  const { t } = useLanguage();
  const { items, count, subtotal, updateQuantity, removeItem } = useCart();
  useCartSync();
  useDocumentMeta({ title: t("cart.title"), noIndex: true });
  if (items.length === 0) return <EmptyCart />;

  const countLabel =
    count === 1 ? t("cart.itemOne") : `${count} ${t("cart.itemMany")}`;

  return (
    <section className="pb-28 pt-8 lg:pb-16 lg:pt-12">
      <Container>
        <div className="mb-6 empty:hidden">
          <CartChangesNotice />
        </div>
        <Reveal direction="top">
          <div className="flex flex-wrap items-baseline gap-x-3 border-b border-line pb-5">
            <h1 className="text-h2 uppercase">{t("cart.title")}</h1>
            <span className="font-label text-label text-muted">
              ({countLabel})
            </span>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
          <div>
            <div className="hidden grid-cols-[minmax(0,1fr)_8rem_7rem] gap-x-4 border-b border-line pb-3 font-label text-caption uppercase tracking-[0.15em] text-muted md:grid">
              <span>{t("cart.header.product")}</span>
              <span className="text-center">{t("cart.header.quantity")}</span>
              <span className="text-end">{t("cart.header.total")}</span>
            </div>

            <ul className="divide-y divide-line">
              {items.map((item) => (
                <CartItemRow
                  key={item.packId}
                  item={item}
                  maxQty={getMaxQuantity(items, item)}
                  onQuantityChange={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </ul>
          </div>

          <CartSummary subtotal={subtotal} />
        </div>
      </Container>

      <MobileCheckoutBar subtotal={subtotal} />
    </section>
  );
}
