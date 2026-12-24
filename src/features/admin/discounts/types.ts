import type { TranslationKey } from "../../../core/l10n"
import type { DiscountKind } from "../../discounts/types"

export interface AdminDiscountStep {
  readonly step: number
  readonly kind: DiscountKind
  readonly value: number
  readonly orderNumber: string | null 
}

export interface AdminDiscountCode {
  readonly id: string
  readonly code: string
  readonly isActive: boolean
  readonly startsAt?: string
  readonly endsAt?: string
  readonly createdAt: string
  readonly uses: number
  readonly discountTotal: number
  readonly steps: readonly AdminDiscountStep[]
}

export interface StepFormRow {
  key: string
  kind: DiscountKind
  value: string
  usedBy?: string 
}

export interface DiscountCodeFormValues {
  code: string
  isActive: boolean
  startsAt: string
  endsAt: string
  steps: StepFormRow[]
}

export interface DiscountCodeErrors {
  code?: TranslationKey
  endsAt?: TranslationKey
  stepsGeneral?: TranslationKey
  stepRows: Record<string, TranslationKey>
}

export interface SaveDiscountCodeInput {
  id?: string
  code: string
  isActive: boolean
  startsAt?: string
  endsAt?: string
  steps: { kind: DiscountKind; value: number }[] 
}