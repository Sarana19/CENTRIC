import { MOCK_ANNOUNCEMENTS } from "../data/announcements"
import type { Announcement } from "../types"

export const getActiveAnnouncements = (): Promise<Announcement[]> => {
  const now = Date.now()

  const active = MOCK_ANNOUNCEMENTS.filter(
    (item) =>
      (!item.startsAt || Date.parse(item.startsAt) <= now) &&
      (!item.endsAt || Date.parse(item.endsAt) >= now)
  )

  return Promise.resolve(active)
}