export interface Banner {
  readonly id: string
  readonly imageUrl: string
  readonly altEn: string
  readonly altAr: string
  readonly link?: string 
  readonly startsAt?: string
  readonly endsAt?: string
  readonly imagePath?: string
}