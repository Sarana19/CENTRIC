import { GOVERNORATES } from "../../../core/constants/governorates"
import {
  MAX_ADDRESS_LENGTH,
  MAX_CITY_LENGTH,
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
} from "../constants/checkout"
import type { CheckoutErrors, CheckoutFormValues, ValidatedCustomer } from "../types"
import { normalizeEgyptPhone } from "./normalizePhone"


export const CHECKOUT_FIELD_ORDER: (keyof CheckoutFormValues)[] = [
  "fullName",
  "phone",
  "governorate",
  "city",
  "address",
  "notes",
]

export type CheckoutValidation =
  | { valid: true; data: ValidatedCustomer }
  | { valid: false; errors: CheckoutErrors }

export function validateCheckout(values: CheckoutFormValues): CheckoutValidation {
  const errors: CheckoutErrors = {}

  const fullName = values.fullName.trim()
  const city = values.city.trim()
  const address = values.address.trim()
  const notes = values.notes.trim()
  const phone = normalizeEgyptPhone(values.phone)
  const governorate = GOVERNORATES.find((item) => item.key === values.governorate)?.key

  if (fullName.length < 3 || fullName.length > MAX_NAME_LENGTH) errors.fullName = "checkout.errors.name"
  if (!phone) errors.phone = "checkout.errors.phone"
  if (!governorate) errors.governorate = "checkout.errors.governorate"
  if (city.length < 2 || city.length > MAX_CITY_LENGTH) errors.city = "checkout.errors.city"
  if (address.length < 8 || address.length > MAX_ADDRESS_LENGTH) errors.address = "checkout.errors.address"
  if (notes.length > MAX_NOTES_LENGTH) errors.notes = "checkout.errors.notes"

  if (!phone || !governorate || Object.keys(errors).length > 0) {
    return { valid: false, errors }
  }

  return { valid: true, data: { fullName, phone, governorate, city, address, notes } }
}