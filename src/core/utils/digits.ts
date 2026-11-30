const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩"

export const toWesternDigits = (value: string) =>
  value.replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))