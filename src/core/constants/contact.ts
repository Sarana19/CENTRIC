import type { IconType } from "react-icons"
import { FaFacebookF, FaInstagram, FaTiktok } from "react-icons/fa6"

export const CONTACT = {
  whatsappNumber: "201000000000", 
  whatsappDisplay: "+20 100 000 0000",
  email: "care@centric.example",
} as const

interface SocialLink {
  readonly name: string
  readonly url: string
  readonly icon: IconType
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  { name: "Instagram", url: "https://www.instagram.com/", icon: FaInstagram },
  { name: "Facebook", url: "https://www.facebook.com/", icon: FaFacebookF },
  { name: "TikTok", url: "https://www.tiktok.com/", icon: FaTiktok },
]