import { useCallback, useState } from "react"
import type { CheckoutErrors, CheckoutFormValues, SetCheckoutField } from "../types"
import { CHECKOUT_FIELD_ORDER, validateCheckout } from "../utils/validateCheckout"

const INITIAL_VALUES: CheckoutFormValues = {
  fullName: "",
  phone: "",
  governorate: "",
  city: "",
  address: "",
  notes: "",
}

export function useCheckoutForm() {
  const [values, setValues] = useState<CheckoutFormValues>(INITIAL_VALUES)
  const [errors, setErrors] = useState<CheckoutErrors>({})

  //remove the error for the field when the user changes its value
  const setField: SetCheckoutField = useCallback((key, value) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev))
  }, [])

  // validate the form and return the validated data or null if there are errors
  const validate = useCallback(() => {
    const result = validateCheckout(values)

    if (!result.valid) {
      setErrors(result.errors)
      const firstInvalid = CHECKOUT_FIELD_ORDER.find((key) => result.errors[key])
      if (firstInvalid) {
        requestAnimationFrame(() => document.getElementById(`checkout-${firstInvalid}`)?.focus())
      }
      return null
    }

    setErrors({})
    return result.data
  }, [values])

  return { values, errors, setField, validate }
}