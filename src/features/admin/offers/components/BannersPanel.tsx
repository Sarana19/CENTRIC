import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import ErrorState from "../../../../core/components/ErrorState"
import SafeImage from "../../../../core/components/SafeImage"
import { IMAGE_ASPECT_CLASS } from "../../../../core/constants/images"
import { BTN_PRIMARY } from "../../../../core/constants/styles"
import { toAppError } from "../../../../core/errors/toAppError"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { formatDateTime } from "../../../../core/utils/formatDate"
import { getScheduleStatus } from "../../../../core/utils/schedule"
import { MAX_RECOMMENDED_BANNERS } from "../../../banners/constants/banners"
import type { Banner } from "../../../banners/types"
import AdminTableSkeleton from "../../shared/components/AdminTableSkeleton"
import { BANNER_LINKS } from "../constants/offers"
import { useAdminBanners, useDeleteBanner, useSaveBanner } from "../hooks/useBannersAdmin"
import { EMPTY_BANNER_FORM, toBannerForm } from "../utils/offerForms"
import BannerForm from "./BannerForm"
import ScheduleBadge from "./ScheduleBadge"
interface PanelProps {
  readonly onEditingChange: (editing: boolean) => void
}
type Editing = { mode: "new" } | { mode: "edit"; item: Banner } | null

export default function BannersPanel({ onEditingChange }: PanelProps) {
  const { t, language } = useLanguage()
  const { data, isLoading, isError, error, refetch } = useAdminBanners()
  const save = useSaveBanner()
  const remove = useDeleteBanner()
  const [editing, setEditing] = useState<Editing>(null)
  const [toDelete, setToDelete] = useState<Banner | null>(null)
useEffect(() => {
  onEditingChange(editing !== null)
  return () => onEditingChange(false)
}, [editing, onEditingChange])
  const items = data ?? []
  const activeCount = items.filter(
    (item) => getScheduleStatus(item.startsAt, item.endsAt) === "active"
  ).length

  if (editing) {
    const current = editing.mode === "edit" ? editing.item : null

    return (
      <BannerForm
        key={current?.id ?? "new"}
        title={t(current ? "admin.offers.banners.editTitle" : "admin.offers.banners.addTitle")}
        initial={current ? toBannerForm(current) : EMPTY_BANNER_FORM}
        pending={save.isPending}
        errorMessage={save.isError ? t(toAppError(save.error).messageKey) : null}
        onCancel={() => {
          save.reset()
          setEditing(null)
        }}
        onSave={(formData) =>
          save.mutate({ ...formData, id: current?.id }, { onSuccess: () => setEditing(null) })
        }
      />
    )
  }

  function renderList() {
    if (isLoading) return <AdminTableSkeleton rows={3} />
    if (isError) return <div className="p-6"><ErrorState error={error} onRetry={() => refetch()} /></div>
    if (items.length === 0) {
      return <p className="px-6 py-12 text-center text-body text-muted">{t("admin.offers.empty")}</p>
    }

    return (
      <ul className="divide-y divide-line">
        {items.map((item) => {
          const link = BANNER_LINKS.find((option) => option.value === (item.link ?? ""))

          return (
            <li
              key={item.id}
              className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-4">
                <SafeImage
                  src={item.imageUrl}
                  alt=""
                  className={`${IMAGE_ASPECT_CLASS} w-12 shrink-0 bg-panel object-cover`}
                />
                <div className="min-w-0">
                  <p className="font-medium">{language === "ar" ? item.altAr : item.altEn}</p>
                  <p className="mt-1 text-caption text-muted">
                    {link ? t(link.labelKey) : t("admin.offers.links.none")} ·{" "}
                    {item.startsAt || item.endsAt ? (
                      <>
                        {item.startsAt &&
                          `${t("admin.offers.from")} ${formatDateTime(item.startsAt, language)} `}
                        {item.endsAt &&
                          `${t("admin.offers.until")} ${formatDateTime(item.endsAt, language)}`}
                      </>
                    ) : (
                      t("admin.offers.always")
                    )}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-4">
                <ScheduleBadge startsAt={item.startsAt} endsAt={item.endsAt} />
                <button
                  type="button"
                  onClick={() => setEditing({ mode: "edit", item })}
                  className="font-label text-caption font-bold uppercase tracking-wider text-ink underline-offset-4 hover:text-primary hover:underline"
                >
                  {t("admin.offers.edit")}
                </button>
                <button
                  type="button"
                  onClick={() => setToDelete(item)}
                  className="font-label text-caption font-bold uppercase tracking-wider text-muted transition-colors hover:text-primary"
                >
                  {t("admin.offers.delete")}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditing({ mode: "new" })} className={`${BTN_PRIMARY} gap-2`}>
          <Plus size={16} />
          {t("admin.offers.banners.add")}
        </button>
      </div>

      {activeCount > MAX_RECOMMENDED_BANNERS && (
        <p className="border-s-2 border-primary bg-primary/5 p-3 text-body-sm">
          {t("admin.offers.banners.tooMany").replace("{{max}}", String(MAX_RECOMMENDED_BANNERS))}
        </p>
      )}

      <div className="border border-line bg-card">{renderList()}</div>

      <ConfirmDialog
        open={toDelete !== null}
        title={t("admin.offers.banners.deleteTitle")}
        message={t("admin.offers.banners.deleteText")}
        confirmLabel={t("admin.offers.delete")}
        cancelLabel={t("admin.offers.cancel")}
        pending={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (!toDelete) return
          remove.mutate(toDelete, { onSettled: () => setToDelete(null) })
        }}
      />
    </div>
  )
}