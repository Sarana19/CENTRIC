import { useEffect, useRef, useState } from "react"
import { Search } from "lucide-react"
import { useDebouncedValue } from "../hooks/useDebouncedValue"

interface DebouncedSearchInputProps {
  readonly initialValue: string
  readonly onChange: (value: string) => void
  readonly placeholder: string
  readonly label: string
  readonly className?: string
}

export default function DebouncedSearchInput({
  initialValue,
  onChange,
  placeholder,
  label,
  className = "",
}: DebouncedSearchInputProps) {
  const [text, setText] = useState(initialValue)
  const debounced = useDebouncedValue(text, 300)
  const committed = useRef(initialValue)

  useEffect(() => {
    if (debounced === committed.current) return
    committed.current = debounced
    onChange(debounced)
  }, [debounced, onChange])

  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{label}</span>
      <Search
        size={16}
        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg bg-panel py-2.5 pe-3 ps-9 text-body-sm outline-none ring-1 ring-transparent transition focus:ring-ink"
      />
    </label>
  )
}