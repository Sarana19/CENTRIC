import { useRef, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Container from "../../../core/components/Container";
import Reveal from "../../../core/components/Reveal";
import { toAppError } from "../../../core/errors/toAppError";
import { useDocumentMeta } from "../../../core/hooks/useDocumentMeta";
import { useLanguage } from "../../../core/hooks/useLanguage";
import { ROUTES } from "../../../app/routes/routes";
import { getPackAvailability } from "../../cart/api/cart.api";
import CartChangesNotice from "../../cart/components/CartChangesNotice";
import { useCart } from "../../cart/hooks/useCart";
import { useCartSync } from "../../cart/hooks/useCartSync";
import { reconcileCart } from "../../cart/utils/reconcileCart";
import CustomerDetailsForm from "../components/CustomerDetailsForm";
import OrderBag from "../components/OrderBag";
import PaymentMethodCard from "../components/PaymentMethodCard";
import { CHECKOUT_FORM_ID } from "../constants/checkout";
import { useCheckoutForm } from "../hooks/useCheckoutForm";
import { usePlaceOrder } from "../hooks/usePlaceOrder";
import { useDiscount } from "../../discounts/hooks/useDiscount";
import { useOrderTotals } from "../../discounts/hooks/useOrderTotals";
export default function CheckoutPage() {
  const { t } = useLanguage();
  useDocumentMeta({ title: t("checkout.title"), noIndex: true });

  const navigate = useNavigate();
  const { items, count, subtotal, clear, applyReconciliation } = useCart();
  const { values, errors, setField, validate } = useCheckoutForm();
  const { mutate, isPending, error } = usePlaceOrder();
  const [checking, setChecking] = useState(false);
  const orderPlaced = useRef(false);
  const idempotencyKey = useRef(crypto.randomUUID());

  useCartSync();
  const totals = useOrderTotals(subtotal);
  const discount = useDiscount();

  if (items.length === 0 && !orderPlaced.current) {
    return <Navigate to={ROUTES.cart} replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isPending || checking) return;

    const customer = validate();
    if (!customer) return;

    setChecking(true);
    try {
      const fresh = await getPackAvailability(items.map((item) => item.packId));
      const result = reconcileCart(items, fresh);

      if (result.changed || result.changes.length > 0) {
        applyReconciliation(result);

        if (result.changes.length > 0) {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }
      }
    } catch {
      // no-op, we will let the server handle it
    } finally {
      setChecking(false);
    }

    const expectedTotal = totals.total;

    mutate(
      {
        customer,
        items: items.map((item) => ({
          packId: item.packId,
          quantity: item.quantity,
        })),
        idempotencyKey: idempotencyKey.current,
        expectedTotal,
        discountCode: totals.discountCode ?? undefined,
      },
      {
        onSuccess: (result) => {
          orderPlaced.current = true;
          clear();
          discount.remove(); 
          navigate(ROUTES.orderConfirmed(result.orderNumber), {
            replace: true,
            state: {
              total: result.total,
              discountAmount: totals.discount,
              discountCode: totals.discountCode,
            },
          });
        },
        onError: async (mutationError) => {
          const errorCode = toAppError(mutationError).code;

          if (errorCode === "INVALID_CODE") {
            discount.remove(); 
            return;
          }
          if (errorCode === "CODE_EXHAUSTED") {
            await discount.refetch(); 
            return;
          }
          if (errorCode !== "PRICE_CHANGED") return;

          
          try {
            const fresh = await getPackAvailability(
              items.map((item) => item.packId),
            );
            applyReconciliation(reconcileCart(items, fresh));
          } catch {
            // 
          }
          await discount.refetch();
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
    );
  }

  return (
    <section className="overflow-x-clip py-8 lg:py-12">
      <Container>
        <Reveal direction="top">
          <h1 className="border-b border-line pb-5 text-h2">
            {t("checkout.title")}
          </h1>
        </Reveal>

        <div className="mt-6 empty:hidden">
          <CartChangesNotice />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10">
          <Reveal direction="bottom">
            <form
              id={CHECKOUT_FORM_ID}
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-6"
            >
              <CustomerDetailsForm
                values={values}
                errors={errors}
                onChange={setField}
              />
              <PaymentMethodCard />
            </form>
          </Reveal>

          <Reveal direction="end" delay={100}>
            <div className="lg:sticky lg:top-[calc(var(--header-h)_+_1.5rem)]">
              <OrderBag
                items={items}
                count={count}
                subtotal={subtotal}
                isPending={isPending || checking}
                errorMessage={error ? t(toAppError(error).messageKey) : null}
              />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
