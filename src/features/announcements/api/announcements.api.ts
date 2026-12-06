import { MOCK_ANNOUNCEMENTS } from "../data/announcements"
import type { Announcement } from "../types"

import { getScheduleStatus } from "../../../core/utils/schedule"

export const getActiveAnnouncements = (): Promise<Announcement[]> =>
  Promise.resolve(
    MOCK_ANNOUNCEMENTS.filter(
      (item) => getScheduleStatus(item.startsAt, item.endsAt) === "active"
    )
  )