export interface Announcement {
  readonly id: string
  readonly textEn: string
  readonly textAr: string
  readonly startsAt?: string // اختياري: العرض يبدأ في التاريخ ده
  readonly endsAt?: string // اختياري: العرض ينتهي في التاريخ ده
}