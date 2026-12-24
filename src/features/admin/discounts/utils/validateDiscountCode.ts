import { fromDateTimeLocal } from "../../../../core/utils/dateInput"
import { CODE_PATTERN, MAX_STEPS } from "../constants/discountCodes"
import type { DiscountCodeErrors, DiscountCodeFormValues, SaveDiscountCodeInput } from "../types"

export type DiscountCodeValidation =
  | { valid: true; data: Omit<SaveDiscountCodeInput, "id"> }
  | { valid: false; errors: DiscountCodeErrors }

const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/

export function validateDiscountCode(values: DiscountCodeFormValues): DiscountCodeValidation {
  const errors: DiscountCodeErrors = { stepRows: {} }
  const code = values.code.trim().toUpperCase()
  const startsAt = fromDateTimeLocal(values.startsAt)
  const endsAt = fromDateTimeLocal(values.endsAt)

  if (!CODE_PATTERN.test(code)) errors.code = "admin.discounts.errors.code"
  if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) {
    errors.endsAt = "admin.offers.errors.dates"
  }
  if (values.steps.length === 0 || values.steps.length > MAX_STEPS) {
    errors.stepsGeneral = "admin.discounts.errors.steps"
  }

  const steps: SaveDiscountCodeInput["steps"] = []
  for (const row of values.steps) {
    const value = Number(row.value)

    if (!MONEY_PATTERN.test(row.value.trim()) || value <= 0) {
      errors.stepRows[row.key] = "admin.discounts.errors.value"
    } else if (row.kind === "percent" && value > 100) {
      errors.stepRows[row.key] = "admin.discounts.errors.percent"
    } else {
      steps.push({ kind: row.kind, value })
    }
  }

  const hasErrors =
    Object.keys(errors.stepRows).length > 0 ||
    Boolean(errors.code || errors.endsAt || errors.stepsGeneral)

  if (hasErrors) return { valid: false, errors }

  return {
    valid: true,
    data: { code, isActive: values.isActive, startsAt, endsAt, steps },
  }
}