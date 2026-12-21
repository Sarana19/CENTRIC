export type DiscountKind = "percent" | "fixed"

export interface DiscountStep {
  readonly step: number
  readonly kind: DiscountKind
  readonly value: number
  readonly used: boolean 
}

// Code verification result from the server: ok (contains an empty step) / exhausted (all steps have been used) / invalid (incorrect, suspended, or expired)
export interface DiscountLadder {
  readonly status: "ok" | "exhausted" | "invalid"
  readonly code: string
  readonly currentStep: number | null 
  readonly steps: readonly DiscountStep[]
}