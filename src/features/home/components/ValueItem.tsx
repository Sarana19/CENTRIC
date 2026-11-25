import type { LucideIcon } from "lucide-react"

interface ValueItemProps {
  readonly icon: LucideIcon
  readonly title: string
  readonly text: string
}

export default function ValueItem({ icon: Icon, title, text }: ValueItemProps) {
  return (
    <div className="flex flex-col gap-3">
      <span className="grid size-12 place-items-center border border-ink text-ink">
        <Icon size={22} />
      </span>
      <h3 className="text-h4">{title}</h3>
      <p className="text-body-sm text-muted">{text}</p>
    </div>
  )
}