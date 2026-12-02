import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

interface StatCardProps {
  readonly label: string
  readonly value: ReactNode
  readonly footer?: ReactNode
  readonly icon: LucideIcon
  readonly loading?: boolean
}

export default function StatCard({ label, value, footer, icon: Icon, loading = false }: StatCardProps) {
  return (
    <div className="border border-line bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="font-label text-caption font-bold uppercase tracking-[0.15em] text-muted">
          {label}
        </p>
        <Icon size={18} className="text-muted" />
      </div>

      {loading ? (
        <div aria-hidden="true" className="mt-4 h-10 w-24 animate-pulse bg-line" />
      ) : (
        <p className="mt-4 font-heading text-h2 font-bold leading-tight">{value}</p>
      )}

      {footer && <div className="mt-3 text-body-sm text-muted">{footer}</div>}
    </div>
  )
}