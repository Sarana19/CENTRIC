import { toDateTimeLocal } from "../../../../core/utils/dateInput"
import type { DiscountKind, DiscountLadder } from "../../../discounts/types"
import type { AdminDiscountCode, DiscountCodeFormValues, StepFormRow } from "../types"

export const createStepRow = (kind: DiscountKind = "percent", value = ""): StepFormRow => ({
  key: crypto.randomUUID(),
  kind,
  value,
})

export const createEmptyCodeForm = (): DiscountCodeFormValues => ({
  code: "",
  isActive: true,
  startsAt: "",
  endsAt: "",
  steps: [createStepRow()],
})

export const toCodeForm = (code: AdminDiscountCode): DiscountCodeFormValues => ({
  code: code.code,
  isActive: code.isActive,
  startsAt: toDateTimeLocal(code.startsAt),
  endsAt: toDateTimeLocal(code.endsAt),
  steps: code.steps.map((item) => ({
    key: crypto.randomUUID(),
    kind: item.kind,
    value: String(item.value),
    usedBy: item.orderNumber ?? undefined,
  })),
})


export const getMaxUsedStep = (rows: readonly StepFormRow[]) =>
  rows.reduce((max, row, index) => (row.usedBy ? index + 1 : max), 0)


export function toPreviewLadder(values: DiscountCodeFormValues): DiscountLadder {
  const steps = values.steps.flatMap((row, index) => {
    const value = Number(row.value)
    return Number.isFinite(value) && value > 0
      ? [{ step: index + 1, kind: row.kind, value, used: Boolean(row.usedBy) }]
      : []
  })
  const next = steps.find((item) => !item.used)

  return {
    status: next ? "ok" : "exhausted",
    code: values.code.trim().toUpperCase(),
    currentStep: next ? next.step : null,
    steps,
  }
}