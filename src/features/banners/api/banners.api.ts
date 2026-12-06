import { fakeNetwork } from "../../../core/utils/fakeNetwork"
import { getScheduleStatus } from "../../../core/utils/schedule"
import { MOCK_BANNERS } from "../data/banners"
import type { Banner } from "../types"


export const getActiveBanners = (): Promise<Banner[]> =>
  fakeNetwork(
    MOCK_BANNERS.filter((banner) => getScheduleStatus(banner.startsAt, banner.endsAt) === "active")
  )