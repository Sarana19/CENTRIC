import type { ReactNode } from "react"
import Container from "./Container"

interface ErrorScreenProps {
  readonly code?: string
  readonly title: string
  readonly message: string
  readonly children?: ReactNode
}

export default function ErrorScreen({ code, title, message, children }: ErrorScreenProps) {
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center gap-4 py-16 text-center">
      {code && (
        <p dir="ltr" className="font-heading text-display font-bold text-primary">
          {code}
        </p>
      )}
      <h1 className="text-h2">{title}</h1>
      <p className="max-w-md text-body text-muted">{message}</p>
      {children && <div className="mt-4 flex flex-wrap justify-center gap-3">{children}</div>}
    </Container>
  )
}