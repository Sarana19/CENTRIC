import type { ReactNode } from "react"

interface FormFieldProps {
  readonly id: string
  readonly label: string
  readonly required?: boolean
  readonly optionalText?: string
  readonly error?: string
  readonly children: ReactNode
}

export default function FormField({
  id,
  label,
  required = false,
  optionalText,
  error,
  children,
}: FormFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block font-label text-caption font-bold uppercase tracking-[0.12em] text-muted"
      >
        {label}
        {required && <span className="text-primary"> *</span>}
        {optionalText && <span className="font-normal normal-case"> ({optionalText})</span>}
      </label>

      {children}

      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-body-sm text-primary">
          {error}
        </p>
      )}
    </div>
  )
}