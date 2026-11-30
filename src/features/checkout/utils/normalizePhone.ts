import { toWesternDigits } from "../../../core/utils/digits"
export function normalizeEgyptPhone(input: string): string | null {
  let digits = toWesternDigits(input).replace(/\D/g, "")

  if (digits.startsWith("0020")) digits = digits.slice(4)
  else if (digits.startsWith("20") && digits.length > 10) digits = digits.slice(2)

  if (digits.startsWith("0")) digits = digits.slice(1)

  return /^1[0125]\d{8}$/.test(digits) ? `+20${digits}` : null
}