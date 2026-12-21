import type { DiscountKind, DiscountLadder, DiscountStep } from "../types"

// لازم يطابق discount_amount() في الداتابيز (011): النسبة بتتقرّب لأقرب قرش (النص لفوق)، والمبلغ الثابت ما بيعدّيش قيمة المنتجات.
// الحساب بالقروش (أعداد صحيحة) عشان نتفادى فروق الكسور العشرية، فيطلع نفس رقم الداتابيز بالظبط
export function calcDiscount(kind: DiscountKind, value: number, subtotal: number): number {
  const subtotalCents = Math.round(subtotal * 100)
  const discountCents =
    kind === "percent"
      ? Math.floor((subtotalCents * Math.round(value * 100) + 5000) / 10000)
      : Math.round(value * 100)

  return Math.min(subtotalCents, discountCents) / 100
}


export function getCurrentStep(ladder: DiscountLadder | undefined): DiscountStep | null {
  if (!ladder || ladder.status !== "ok") return null
  return ladder.steps.find((step) => step.step === ladder.currentStep) ?? null
}