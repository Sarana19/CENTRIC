import { useRef, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ChevronDown, Loader2 } from "lucide-react"
import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import FormField from "../../../../core/components/FormField"
import { BTN_OUTLINE, BTN_PRIMARY, INPUT_CLASS } from "../../../../core/constants/styles"
import { toAppError } from "../../../../core/errors/toAppError"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { formatFullDateTime } from "../../../../core/utils/formatDate"
import { ROUTES } from "../../../../app/routes/routes"
import { CATEGORIES } from "../../../products/constants/categories"
import { formatPieces, getStockStatus } from "../../../products/utils/productHelpers"
import { MAX_DESCRIPTION } from "../constants/productForm"
import { useSaveProduct } from "../hooks/useSaveProduct"
import { useUnsavedGuard } from "../../shared/hooks/useUnsavedGuard";
import type { ProductFormErrors, ProductFormValues } from "../types"
import { validateProductForm } from "../utils/validateProductForm"
import ImageUploader from "./ImageUploader"
import PacksEditor from "./PacksEditor"
import { getStockCoverage } from "../utils/productForm"
import { BASE_PACK_PIECES } from "../../../products/constants/stock"

interface ProductFormProps {
  readonly title: string;
  readonly initialValues: ProductFormValues;
  readonly productId?: string;
  readonly lastModified?: string;
}

const CARD = "border border-line bg-card p-6";
const SECTION_TITLE =
  "font-label text-caption font-bold uppercase tracking-[0.15em] text-muted";
const EMPTY_ERRORS: ProductFormErrors = { packRows: {} };

export default function ProductForm({
  title,
  initialValues,
  productId,
  lastModified,
}: ProductFormProps) {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { mutate, isPending, error } = useSaveProduct();

  const [values, setValues] = useState<ProductFormValues>(initialValues);
  const [errors, setErrors] = useState<ProductFormErrors>(EMPTY_ERRORS);
  const snapshot = useRef(JSON.stringify(initialValues));

  const initialPaths = useRef(
    initialValues.images.flatMap((image) => (image.path ? [image.path] : [])),
  );
  const isDirty = JSON.stringify(values) !== snapshot.current;
  const guard = useUnsavedGuard(isDirty, () => navigate(ROUTES.adminProducts));

  
  function update(patch: Partial<ProductFormValues>) {
    setValues((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as (keyof ProductFormValues)[]) {
        if (key === "packs") {
          next.packsGeneral = undefined
          next.packRows = {}
        } else if (key !== "isActive" && key !== "baseStock") {
  next[key] = undefined
}
      }
      return next;
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isPending) return;

    const result = validateProductForm(values);
    if (!result.valid) {
      setErrors(result.errors);
      requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>(
          '[aria-invalid="true"]',
        );
        first?.scrollIntoView({ block: "center", behavior: "smooth" });
        first?.focus();
      });
      return;
    }
    const keptPaths = new Set(
      values.images.flatMap((image) => (image.path ? [image.path] : [])),
    );
    const removedImagePaths = initialPaths.current.filter(
      (path) => !keptPaths.has(path),
    );
    mutate(
      { ...result.data, id: productId, removedImagePaths },
      {
        onSuccess: () => {
          guard.allowLeave();
          navigate(ROUTES.adminProducts);
        },
      },
    );
  }

  

  const err = (key: "nameEn" | "nameAr" | "descriptionEn" | "descriptionAr" | "category" | "images"|"stock") => {
    const message = errors[key]
    return message ? t(message) : undefined
  }

  const aria = (key: "nameEn" | "nameAr" | "descriptionEn" | "descriptionAr" | "category" | "images"|"stock") => ({
    id: `product-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `product-${key}-error` : undefined,
  });

  const stockStatus = getStockStatus(
  Number(values.stock) || 0,
  values.packs
    .map((row) => ({ pieces: Number(row.pieces) || 0 }))
    .filter((pack) => pack.pieces >= BASE_PACK_PIECES)
)
const coverage = getStockCoverage(values.stock, values.packs)
  const saveLabel = isPending
    ? t("admin.products.form.saving")
    : productId
      ? t("admin.products.form.save")
      : t("admin.products.form.create");

  const saveButton = (
    <button
      type="submit"
      disabled={isPending || !isDirty}
      className={`${BTN_PRIMARY} gap-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary`}
    >
      {isPending && <Loader2 size={16} className="animate-spin" />}
      {saveLabel}
    </button>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <nav className="flex flex-wrap items-center gap-2 font-label text-caption uppercase tracking-[0.15em] text-muted">
        <Link
          to={ROUTES.adminProducts}
          className="transition-colors hover:text-ink"
        >
          {t("admin.nav.products")}
        </Link>
        <span>/</span>
        <span className="text-ink">{title}</span>
      </nav>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-h2">{title}</h1>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={guard.requestCancel}
            className={BTN_OUTLINE}
          >
            {t("admin.products.form.cancel")}
          </button>
          {saveButton}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="border border-primary bg-primary/5 p-3 text-body-sm text-primary"
        >
          {t(toAppError(error).messageKey)}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-6">
          <section className={CARD}>
            <h2 className={SECTION_TITLE}>{t("admin.products.form.basic")}</h2>

            <div className="mt-5 flex flex-col gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  id="product-nameEn"
                  label={t("admin.products.form.nameEn")}
                  required
                  error={err("nameEn")}
                >
                  <input
                    {...aria("nameEn")}
                    type="text"
                    value={values.nameEn}
                    onChange={(e) => update({ nameEn: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </FormField>
                <FormField
                  id="product-nameAr"
                  label={t("admin.products.form.nameAr")}
                  required
                  error={err("nameAr")}
                >
                  <input
                    {...aria("nameAr")}
                    type="text"
                    dir="rtl"
                    value={values.nameAr}
                    onChange={(e) => update({ nameAr: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </FormField>
              </div>

              <FormField
                id="product-descriptionEn"
                label={t("admin.products.form.descriptionEn")}
                error={err("descriptionEn")}
              >
                <textarea
                  {...aria("descriptionEn")}
                  rows={3}
                  maxLength={MAX_DESCRIPTION}
                  value={values.descriptionEn}
                  onChange={(e) => update({ descriptionEn: e.target.value })}
                  className={`${INPUT_CLASS} resize-none`}
                />
              </FormField>

              <FormField
                id="product-descriptionAr"
                label={t("admin.products.form.descriptionAr")}
                error={err("descriptionAr")}
              >
                <textarea
                  {...aria("descriptionAr")}
                  rows={3}
                  dir="rtl"
                  maxLength={MAX_DESCRIPTION}
                  value={values.descriptionAr}
                  onChange={(e) => update({ descriptionAr: e.target.value })}
                  className={`${INPUT_CLASS} resize-none`}
                />
                <p className="mt-1.5 text-caption text-muted">
                  {t("admin.products.form.descriptionHint")}
                </p>
              </FormField>

              <FormField
                id="product-category"
                label={t("admin.products.form.category")}
                required
                error={err("category")}
              >
                <div className="relative">
                  <select
                    {...aria("category")}
                    value={values.category}
                    onChange={(e) => {
                      const next = CATEGORIES.find(
                        (c) => c.slug === e.target.value,
                      )?.slug;
                      update({ category: next ?? "" });
                    }}
                    className={`${INPUT_CLASS} appearance-none pe-10`}
                  >
                    <option value="" disabled>
                      {t("admin.products.form.categoryPlaceholder")}
                    </option>
                    {CATEGORIES.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {t(category.labelKey)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-muted"
                  />
                </div>
              </FormField>
            </div>
          </section>

          <section className={CARD}>
            <h2 className={SECTION_TITLE}>{t("admin.products.form.packs")}</h2>
            <p className="mb-4 mt-1 text-body-sm text-muted">{t("admin.products.form.packsHint")}</p>
            <div className="mb-6 border-b border-line pb-6">
  <FormField id="product-stock" label={t("admin.products.form.stockLabel")} required error={err("stock")}>
    <input
      {...aria("stock")}
      type="number"
      inputMode="numeric"
      min={0}
      value={values.stock}
      onChange={(e) => update({ stock: e.target.value })}
      className={`${INPUT_CLASS} sm:max-w-48`}
    />
  </FormField>
  <p className="mt-1.5 text-caption text-muted">{t("admin.products.form.stockHint")}</p>
  {coverage.length > 0 && (
    <p className="mt-2 text-body-sm text-ink">
      {t("admin.products.form.stockEnough")}{" "}
      {coverage.map((item) => `${formatPieces(item.pieces, language)} × ${item.count}`).join(" · ")}
    </p>
  )}
</div>                                                                                                                                    
            <PacksEditor
              rows={values.packs}
              rowErrors={errors.packRows}
              generalError={
                errors.packsGeneral ? t(errors.packsGeneral) : undefined
              }
              onChange={(packs) => update({ packs })}
            />
          </section>
        </div>

        <div className="flex flex-col gap-6">
          <section className={CARD}>
            <h2 className={SECTION_TITLE}>{t("admin.products.form.images")}</h2>
            <div className="mt-3">
              <ImageUploader
                images={values.images}
                error={err("images")}
                onChange={(images) => update({ images })}
              />
            </div>
          </section>

          <section className={CARD}>
            <h2 className={SECTION_TITLE}>
              {t("admin.products.form.visibility")}
            </h2>

            <div role="radiogroup" className="mt-4 flex flex-col gap-3">
              {[
                { value: true, label: "active", text: "activeText" },
                { value: false, label: "inactive", text: "inactiveText" },
              ].map((option) => (
                <label
                  key={option.label}
                  className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                    values.isActive === option.value
                      ? "border-ink"
                      : "border-line hover:border-muted"
                  }`}
                >
                  <input
                    type="radio"
                    name="visibility"
                    checked={values.isActive === option.value}
                    onChange={() => update({ isActive: option.value })}
                    className="mt-1 accent-primary"
                  />
                  <span>
                    <span className="block font-heading text-body-sm font-bold">
                      {t(
                        `admin.products.form.${option.label}` as "admin.products.form.active",
                      )}
                    </span>
                    <span className="block text-caption text-muted">
                      {t(
                        `admin.products.form.${option.text}` as "admin.products.form.activeText",
                      )}
                    </span>
                  </span>
                </label>
              ))}
            </div>

            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-body-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">
                  {t("admin.products.form.lastModified")}
                </dt>
                <dd>
                  {lastModified
                    ? formatFullDateTime(lastModified, language)
                    : t("admin.products.form.notSaved")}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">
                  {t("admin.products.form.inventoryStatus")}
                </dt>
                <dd
                  className={
                    stockStatus === "ok" ? "" : "font-bold text-primary"
                  }
                >
                  {stockStatus === "ok" && t("admin.products.form.inStock")}
                  {stockStatus === "low" && t("admin.products.lowStock")}
                  {stockStatus === "soldOut" && t("products.soldOut")}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      {isDirty && (
        <div className="sticky bottom-0 -mx-4 flex flex-col gap-3 border-t border-line bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between lg:-mx-10 lg:px-10">
          <p className="text-body-sm text-muted">
            {t("admin.products.form.unsaved")}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={guard.requestCancel}
              className={BTN_OUTLINE}
            >
              {t("admin.products.form.discard")}
            </button>
            {saveButton}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={guard.dialogOpen}
        title={t("admin.products.form.discardDialog.title")}
        message={t("admin.products.form.discardDialog.message")}
        confirmLabel={t("admin.products.form.discardDialog.confirm")}
        cancelLabel={t("admin.products.form.discardDialog.keep")}
        onCancel={guard.keepEditing}
        onConfirm={guard.discard}
      />
    </form>
  );
}
