import { ROUTES } from "../../../app/routes/routes"
import type { Banner } from "../types"

export const MOCK_BANNERS: Banner[] = [
  {
    id: "winter-offer",
    imageUrl: "/images/banners/winter-offer.jpg",
    altEn: "Winter offer: up to 20% off selected packs",
    altAr: "عرض الشتاء: خصم حتى 20% على باقات مختارة",
    link: ROUTES.shop,
  },
  {
    
    id: "expired-banner",
    imageUrl: "/images/banners/expired.jpg",
    altEn: "Expired offer",
    altAr: "عرض منتهي",
    endsAt: "2026-01-01T00:00:00.000Z",
  },
]