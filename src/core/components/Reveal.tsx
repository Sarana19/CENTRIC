import type { ReactNode } from "react"
import { useInView } from "../hooks/useInView"

type Direction = "top" | "bottom" | "start" | "end" | "fade"

interface RevealProps {
  readonly children: ReactNode
  readonly direction?: Direction
  readonly delay?: number
  readonly className?: string
}

export default function Reveal({
  children,
  direction = "bottom",
  delay = 0,
  className = "",
}: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>()

  return (
    <div
      ref={ref}
      data-dir={direction}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal min-w-0 ${inView ? "is-visible" : ""} ${className}`}    >
      {children}
    </div>
  )
}