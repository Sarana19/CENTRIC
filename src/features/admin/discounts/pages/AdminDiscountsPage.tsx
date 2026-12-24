import { useState } from "react"
import { Plus } from "lucide-react"
import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import ErrorState from "../../../../core/components/ErrorState"
import { BTN_PRIMARY } from "../../../../core/constants/styles"
import { toAppError } from "../../../../core/errors/toAppError"
import { useDocumentMeta } from "../../../../core/hooks/useDocumentMeta"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import AdminPageHeader from "../../shared/components/AdminPageHeader"
import AdminTableSkeleton from "../../shared/components/AdminTableSkeleton"
import DiscountCodeCard from "../components/DiscountCodeCard"
import DiscountCodeForm from "../components/DiscountCodeForm"
import {
  useAdminDiscountCodes,
  useDeleteDiscountCode,
  useSaveDiscountCode,
} from "../hooks/useDiscountCodesAdmin"
import type { AdminDiscountCode } from "../types"
import { createEmptyCodeForm, toCodeForm } from "../utils/discountCodeForm"

export default function AdminDiscountsPage() {
  const { t } = useLanguage()
  const codes = useAdminDiscountCodes()
  const save = useSaveDiscountCode()
  const remove = useDeleteDiscountCode()
  const [editing, setEditing] = useState<AdminDiscountCode | "new" | null>(null)
  const [toDelete, setToDelete] = useState<AdminDiscountCode | null>(null)

  useDocumentMeta({ title: t("admin.nav.discounts"), noIndex: true })

  function closeForm() {
    save.reset()
    setEditing(null)
  }

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        eyebrow={t("admin.discounts.eyebrow")}
        title={t("admin.discounts.title")}
        subtitle={t("admin.discounts.subtitle")}
      />

      {editing !== null ? (
        <DiscountCodeForm
          key={editing === "new" ? "new" : editing.id}
          id={editing === "new" ? undefined : editing.id}
          initial={editing === "new" ? createEmptyCodeForm() : toCodeForm(editing)}
          pending={save.isPending}
          error={save.error}
          onCancel={closeForm}
          onSubmit={(input) => save.mutate(input, { onSuccess: closeForm })}
        />
      ) : (
        <>
          <div>
            <button type="button" onClick={() => setEditing("new")} className={`${BTN_PRIMARY} gap-2`}>
              <Plus size={16} />
              {t("admin.discounts.add")}
            </button>
          </div>

          {codes.isLoading && <AdminTableSkeleton rows={3} />}

          {codes.isError && <ErrorState error={codes.error} onRetry={() => void codes.refetch()} />}

          {codes.data && codes.data.length === 0 && (
            <p className="text-body text-muted">{t("admin.discounts.empty")}</p>
          )}

          {codes.data && codes.data.length > 0 && (
            <div className="flex flex-col gap-4">
              {codes.data.map((code) => (
                <DiscountCodeCard
                  key={code.id}
                  code={code}
                  onEdit={() => setEditing(code)}
                  onDelete={() => {
                    remove.reset()
                    setToDelete(code)
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {remove.isError && (
        <p role="alert" className="text-body-sm text-primary">
          {t(toAppError(remove.error).messageKey)}
        </p>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={t("admin.discounts.deleteTitle")}
        message={t("admin.discounts.deleteText")}
        confirmLabel={t("admin.discounts.delete")}
        cancelLabel={t("admin.discounts.cancel")}
        pending={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (!toDelete) return
          remove.mutate(toDelete.id, { onSettled: () => setToDelete(null) })
        }}
      />
    </div>
  )
}