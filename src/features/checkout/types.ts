import type { TranslationKey } from "../../core/l10n"
import type { GovernorateKey } from "../../core/constants/governorates"

export interface CheckoutFormValues {
  fullName: string
  phone: string
  governorate: GovernorateKey | ""
  city: string
  address: string
  notes: string
}

export type CheckoutErrors = Partial<Record<keyof CheckoutFormValues, TranslationKey>>

export type SetCheckoutField = <K extends keyof CheckoutFormValues>(
  key: K,
  value: CheckoutFormValues[K]
) => void

export interface ValidatedCustomer {
  fullName: string
  phone: string 
  governorate: GovernorateKey
  city: string
  address: string
  notes: string
}

export interface PlaceOrderRequest {
  idempotencyKey: string
  customer: ValidatedCustomer
  expectedTotal: number 
  items: { packId: string; quantity: number }[]
  discountCode?: string
}

export interface PlaceOrderResult {
  orderNumber: string
  total: number
}