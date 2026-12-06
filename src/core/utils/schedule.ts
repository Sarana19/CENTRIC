export type ScheduleStatus = "active" | "scheduled" | "expired"


export function getScheduleStatus(
  startsAt?: string,
  endsAt?: string,
  now = Date.now()
): ScheduleStatus {
  if (startsAt && Date.parse(startsAt) > now) return "scheduled"
  if (endsAt && Date.parse(endsAt) < now) return "expired"
  return "active"
}