import {  useEffect ,useState } from "react"
import { Plus } from "lucide-react"
import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import ErrorState from "../../../../core/components/ErrorState"
import { BTN_PRIMARY } from "../../../../core/constants/styles"
import { toAppError } from "../../../../core/errors/toAppError"
import { useLanguage } from "../../../../core/hooks/useLanguage"
import { formatDateTime } from "../../../../core/utils/formatDate"
import { getScheduleStatus } from "../../../../core/utils/schedule"
import type { Announcement } from "../../../announcements/types"
import AdminTableSkeleton from "../../shared/components/AdminTableSkeleton"
import { MAX_ACTIVE_MESSAGES } from "../constants/offers"
import {
  useAdminAnnouncements,
  useDeleteAnnouncement,
  useSaveAnnouncement,
} from "../hooks/useAnnouncementsAdmin"
import { EMPTY_ANNOUNCEMENT_FORM, toAnnouncementForm } from "../utils/offerForms"
import AnnouncementForm from "./AnnouncementForm"
import ScheduleBadge from "./ScheduleBadge"

interface PanelProps {
  readonly onEditingChange: (editing: boolean) => void
}
type Editing = { mode: "new" } | { mode: "edit"; item: Announcement } | null

export default function AnnouncementsPanel({ onEditingChange }: PanelProps) {
  const { t, language } = useLanguage()
  const { data, isLoading, isError, error, refetch } = useAdminAnnouncements()
  const save = useSaveAnnouncement()
  const remove = useDeleteAnnouncement()
  const [editing, setEditing] = useState<Editing>(null)
  const [toDelete, setToDelete] = useState<Announcement | null>(null)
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
      <AnnouncementForm
        key={current?.id ?? "new"}
        title={t(current ? "admin.offers.messages.editTitle" : "admin.offers.messages.addTitle")}
        initial={current ? toAnnouncementForm(current) : EMPTY_ANNOUNCEMENT_FORM}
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
    if (isLoading) return <AdminTableSkeleton rows={4} />
    if (isError) return <div className="p-6"><ErrorState error={error} onRetry={() => refetch()} /></div>
    if (items.length === 0) {
      return <p className="px-6 py-12 text-center text-body text-muted">{t("admin.offers.empty")}</p>
    }

    return (
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-medium">{language === "ar" ? item.textAr : item.textEn}</p>
              <p className="mt-1 text-caption text-muted">
                {item.startsAt || item.endsAt ? (
                  <>
                    {item.startsAt && `${t("admin.offers.from")} ${formatDateTime(item.startsAt, language)} `}
                    {item.endsAt && `${t("admin.offers.until")} ${formatDateTime(item.endsAt, language)}`}
                  </>
                ) : (
                  t("admin.offers.always")
                )}
              </p>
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
        ))}
      </ul>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditing({ mode: "new" })} className={`${BTN_PRIMARY} gap-2`}>
          <Plus size={16} />
          {t("admin.offers.messages.add")}
        </button>
      </div>

      {activeCount > MAX_ACTIVE_MESSAGES && (
        <p className="border-s-2 border-primary bg-primary/5 p-3 text-body-sm">
          {t("admin.offers.messages.tooMany").replace("{{max}}", String(MAX_ACTIVE_MESSAGES))}
        </p>
      )}

      <div className="border border-line bg-card">{renderList()}</div>

      <ConfirmDialog
        open={toDelete !== null}
        title={t("admin.offers.messages.deleteTitle")}
        message={t("admin.offers.messages.deleteText")}
        confirmLabel={t("admin.offers.delete")}
        cancelLabel={t("admin.offers.cancel")}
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