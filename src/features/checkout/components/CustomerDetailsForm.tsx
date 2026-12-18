import { ChevronDown } from "lucide-react"
import FormField from "../../../core/components/FormField"
import { INPUT_CLASS } from "../../../core/constants/styles"
import { useLanguage } from "../../../core/hooks/useLanguage"
import {
  MAX_ADDRESS_LENGTH,
  MAX_CITY_LENGTH,
  MAX_NAME_LENGTH,
  MAX_NOTES_LENGTH,
} from "../constants/checkout"
import type { CheckoutErrors, CheckoutFormValues, SetCheckoutField } from "../types"
import { GOVERNORATES, type GovernorateKey } from "../../../core/constants/governorates"

interface CustomerDetailsFormProps {
  readonly values: CheckoutFormValues
  readonly errors: CheckoutErrors
  readonly onChange: SetCheckoutField
}

export default function CustomerDetailsForm({ values, errors, onChange }: CustomerDetailsFormProps) {
  const { t } = useLanguage()

  const errorText = (name: keyof CheckoutFormValues) => {
    const key = errors[name]
    return key ? t(key) : undefined
  }

  const aria = (name: keyof CheckoutFormValues) => ({
    id: `checkout-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `checkout-${name}-error` : undefined,
  })

  return (
    <section className="border border-line bg-card p-6 sm:p-8">
      <h2 className="text-h4 uppercase">{t("checkout.details.title")}</h2>
      <p className="mt-1 text-body-sm text-muted">{t("checkout.details.subtitle")}</p>

      <div className="mt-6 flex flex-col gap-5">
        <FormField
          id="checkout-fullName"
          label={t("checkout.fields.fullName")}
          required
          error={errorText("fullName")}
        >
          <input
            {...aria("fullName")}
            type="text"
            maxLength={MAX_NAME_LENGTH}
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => onChange("fullName", e.target.value)}
            placeholder={t("checkout.fields.fullNamePlaceholder")}
            className={INPUT_CLASS}
          />
        </FormField>

        <FormField
          id="checkout-phone"
          label={t("checkout.fields.phone")}
          required
          error={errorText("phone")}
        >
          
          <div
            dir="ltr"
            className={`flex items-stretch rounded-lg bg-panel ring-1 transition focus-within:ring-ink ${
              errors.phone ? "ring-primary" : "ring-transparent"
            }`}
          >
            <span className="grid place-items-center border-r border-line px-4 font-label text-body-sm text-muted">
              +20
            </span>
            <input
              {...aria("phone")}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              value={values.phone}
              onChange={(e) => onChange("phone", e.target.value)}
              placeholder={t("checkout.fields.phonePlaceholder")}
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-body-sm outline-none placeholder:text-muted"
            />
          </div>
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            id="checkout-governorate"
            label={t("checkout.fields.governorate")}
            required
            error={errorText("governorate")}
          >
            <div className="relative">
              <select
                {...aria("governorate")}
                value={values.governorate}
                onChange={(e) => onChange("governorate", e.target.value as GovernorateKey | "")}
                className={`${INPUT_CLASS} appearance-none pe-10`}
              >
                <option value="" disabled>
                  {t("checkout.fields.governoratePlaceholder")}
                </option>
                {GOVERNORATES.map((item) => (
                  <option key={item.key} value={item.key}>
                    {t(item.labelKey)}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-muted"
              />
            </div>
          </FormField>

          <FormField
            id="checkout-city"
            label={t("checkout.fields.city")}
            required
            error={errorText("city")}
          >
            <input
              {...aria("city")}
              type="text"
              autoComplete="address-level2"
              value={values.city}
              onChange={(e) => onChange("city", e.target.value)}
              placeholder={t("checkout.fields.cityPlaceholder")}
              className={INPUT_CLASS}
              maxLength={MAX_CITY_LENGTH}
            />
          </FormField>
        </div>

        <FormField
          id="checkout-address"
          label={t("checkout.fields.address")}
          required
          error={errorText("address")}
        >
          <input
            {...aria("address")}
            type="text"
            maxLength={MAX_ADDRESS_LENGTH}
            autoComplete="street-address"
            value={values.address}
            onChange={(e) => onChange("address", e.target.value)}
            placeholder={t("checkout.fields.addressPlaceholder")}
            className={INPUT_CLASS}
          />
        </FormField>

        <FormField
          id="checkout-notes"
          label={t("checkout.fields.notes")}
          optionalText={t("checkout.fields.optional")}
          error={errorText("notes")}
        >
          <textarea
            {...aria("notes")}
            rows={3}
            maxLength={MAX_NOTES_LENGTH}
            value={values.notes}
            onChange={(e) => onChange("notes", e.target.value)}
            placeholder={t("checkout.fields.notesPlaceholder")}
            className={`${INPUT_CLASS} resize-none`}
          />
        </FormField>
      </div>
    </section>
  )
}