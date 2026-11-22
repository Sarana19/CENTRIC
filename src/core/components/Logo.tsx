export default function Logo({ className = "" }: Readonly<{ className?: string }>) {
  return (
    <span
      dir="ltr"
      aria-label="CENTRIC"
      className={`keep-tracking inline-flex items-center font-heading font-bold uppercase leading-none tracking-[0.18em] text-ink ${className}`}
    >
      C
      <svg viewBox="0 0 14 16" className="mx-[0.08em] h-[0.72em] w-[0.72em]" aria-hidden="true">
        <rect y="0" width="14" height="3.5" fill="currentColor" />
        <rect y="6.25" width="14" height="3.5" className="fill-primary" />
        <rect y="12.5" width="14" height="3.5" fill="currentColor" />
      </svg>
      NTRIC
    </span>
  )
}