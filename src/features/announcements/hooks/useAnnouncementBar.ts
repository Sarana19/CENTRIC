import { useEffect } from "react"
import { useLanguage } from "../../../core/hooks/useLanguage"
import { useAnnouncements } from "./useAnnouncements"

const HINT_KEY = "centric_has_announcements"

function readHint() {
  try {
    return localStorage.getItem(HINT_KEY) === "1"
  } catch {
    return false
  }
}


export function useAnnouncementBar() {
  const { language } = useLanguage()
  const { data, isLoading } = useAnnouncements()

  const messages = (data ?? []).map((item) => (language === "ar" ? item.textAr : item.textEn))
  const hasMessages = messages.length > 0


  useEffect(() => {
    if (isLoading) return
    try {
      localStorage.setItem(HINT_KEY, hasMessages ? "1" : "0")
    } catch {
      //
    }
  }, [isLoading, hasMessages])

  
  const visible = isLoading ? readHint() : hasMessages

  return { messages, visible, loading: isLoading }
}