import { Plus, Trash2 } from "lucide-react"
import FormField from "../../../../core/components/FormField"
import { INPUT_CLASS } from "../../../../core/constants/styles"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { formatPrice } from "../../../../core/utils/formatPrice"
import { PACK_PRESETS } from "../constants/productForm"
import type { PackErrors, PackFormRow } from "../types"
import { createPackRow } from "../utils/productForm"

interface PacksEditorProps {
  readonly rows: readonly PackFormRow[]
  readonly rowErrors: Record<string, PackErrors>
  readonly generalError?: string
  readonly onChange: (rows: PackFormRow[]) => void
}

export default function PacksEditor({ rows, rowErrors, generalError, onChange }: PacksEditorProps) {
  const { t, language } = useLanguage()

  const updateRow = (key: string, patch: Partial<PackFormRow>) =>
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)))

  const usedPieces = new Set(rows.map((row) => Number(row.pieces)))

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-label text-caption font-bold uppercase tracking-wider text-muted">
          {t("admin.products.form.quickAdd")}
        </span>
        {PACK_PRESETS.map((pieces) => (
          <button
            key={pieces}
            type="button"
            disabled={usedPieces.has(pieces)}
            onClick={() => onChange([...rows, createPackRow(pieces)])}
            className="bg-panel px-3 py-1.5 font-label text-caption font-bold transition-colors hover:bg-line disabled:cursor-not-allowed disabled:opacity-40"
          >
            + {pieces}
          </button>
        ))}
      </div>

      <ul className="mt-4 flex flex-col gap-4">
        {rows.map((row) => {
          const errors = rowErrors[row.key] ?? {}
          const pieces = Number(row.pieces)
          const price = Number(row.price)
          const showPerPiece = pieces >= 1 && price > 0 && Number.isFinite(price)
          const field = (name: keyof PackFormRow) => `pack-${row.key}-${name}`
          const err = (name: keyof PackErrors) => (errors[name] ? t(errors[name]) : undefined)
          const aria = (name: keyof PackErrors) => ({
            id: field(name),
            "aria-invalid": errors[name] ? true : undefined,
            "aria-describedby": errors[name] ? `${field(name)}-error` : undefined,
          })

          return (
            <li key={row.key} className="border border-line p-4">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <FormField id={field("pieces")} label={t("admin.products.form.pieces")} error={err("pieces")}>
                  <input
                    {...aria("pieces")}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={row.pieces}
                    onChange={(e) => updateRow(row.key, { pieces: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </FormField>

                <FormField id={field("price")} label={t("admin.products.form.price")} error={err("price")}>
                  <input
                    {...aria("price")}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={row.price}
                    onChange={(e) => updateRow(row.key, { price: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </FormField>

                <FormField
                  id={field("oldPrice")}
                  label={t("admin.products.form.oldPrice")}
                  optionalText={t("admin.products.form.optional")}
                  error={err("oldPrice")}
                >
                  <input
                    {...aria("oldPrice")}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={row.oldPrice}
                    onChange={(e) => updateRow(row.key, { oldPrice: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </FormField>

                <FormField id={field("stock")} label={t("admin.products.form.stock")} error={err("stock")}>
                  <input
                    {...aria("stock")}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={row.stock}
                    onChange={(e) => updateRow(row.key, { stock: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </FormField>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-body-sm text-muted">
                  {showPerPiece &&
                    t("admin.products.form.perPiece").replace(
                      "{{price}}",
                      formatPrice(price / pieces, language, 1)
                    )}
                </p>
                <button
                  type="button"
                  disabled={rows.length === 1}
                  onClick={() => onChange(rows.filter((item) => item.key !== row.key))}
                  className="inline-flex h-10 items-center gap-1.5 px-1 font-label text-caption font-bold uppercase tracking-wider text-muted transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-muted"
                >
                  <Trash2 size={14} />
                  {t("admin.products.form.removePack")}
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {generalError && (
        <p role="alert" className="mt-3 text-body-sm text-primary">
          {generalError}
        </p>
      )}

      <button
        type="button"
        onClick={() => onChange([...rows, createPackRow()])}
        className="mt-4 inline-flex items-center gap-2 font-label text-label font-bold uppercase tracking-[0.12em] text-ink underline-offset-4 hover:text-primary hover:underline"
      >
        <Plus size={16} />
        {t("admin.products.form.addPack")}
      </button>
    </div>
  )
}