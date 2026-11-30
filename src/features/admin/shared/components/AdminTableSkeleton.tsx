export default function AdminTableSkeleton({ rows = 6 }: Readonly<{ rows?: number }>) {
  return (
    <div aria-hidden="true" className="divide-y divide-line">
      {Array.from({ length: rows }, (_, i) => (
        <div key={`row-${i}`} className="flex animate-pulse items-center gap-4 px-4 py-4">
          <div className="h-4 w-24 bg-line" />
          <div className="h-4 flex-1 bg-line" />
          <div className="h-4 w-20 bg-line" />
        </div>
      ))}
    </div>
  )
}