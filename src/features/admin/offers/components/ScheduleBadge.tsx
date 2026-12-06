import { useLanguage } from "../../../../core/hooks/useLanguage"
import { getScheduleStatus, type ScheduleStatus } from "../../../../core/utils/schedule"

const STYLE: Record<ScheduleStatus, string> = {
  active: "bg-ink text-white",
  scheduled: "bg-primary/10 text-primary",
  expired: "bg-panel text-muted",
}

interface ScheduleBadgeProps {
  readonly startsAt?: string
  readonly endsAt?: string
}

export default function ScheduleBadge({ startsAt, endsAt }: ScheduleBadgeProps) {
  const { t } = useLanguage()
  const status = getScheduleStatus(startsAt, endsAt)

  return (
    <span
      className={`inline-block px-2 py-1 font-label text-caption font-bold uppercase tracking-wider ${STYLE[status]}`}
    >
      {t(`admin.offers.status.${status}`)}
    </span>
  )
}