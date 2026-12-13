import { fromDateTimeLocal } from "../../../../core/utils/dateInput";
import { BANNER_LINKS, MAX_ALT, MAX_TEXT } from "../constants/offers";
import type {
  AnnouncementErrors,
  AnnouncementFormValues,
  BannerErrors,
  BannerFormValues,
  SaveAnnouncementInput,
  SaveBannerInput,
} from "../types";

const endsBeforeStart = (startsAt: string, endsAt: string) =>
  Boolean(startsAt && endsAt) && new Date(endsAt) <= new Date(startsAt);

const inRange = (text: string, max: number) =>
  text.length >= 1 && text.length <= max;

export type AnnouncementValidation =
  | { valid: true; data: Omit<SaveAnnouncementInput, "id"> }
  | { valid: false; errors: AnnouncementErrors };

export type BannerValidation =
  | { valid: true; data: Omit<SaveBannerInput, "id"> }
  | { valid: false; errors: BannerErrors };

export function validateAnnouncement(
  values: AnnouncementFormValues,
): AnnouncementValidation {
  const errors: AnnouncementErrors = {};
  const textEn = values.textEn.trim();
  const textAr = values.textAr.trim();

  if (!inRange(textEn, MAX_TEXT)) errors.textEn = "admin.offers.errors.text";
  if (!inRange(textAr, MAX_TEXT)) errors.textAr = "admin.offers.errors.text";
  if (endsBeforeStart(values.startsAt, values.endsAt))
    errors.endsAt = "admin.offers.errors.dates";

  if (Object.keys(errors).length > 0) return { valid: false, errors };

  return {
    valid: true,
    data: {
      textEn,
      textAr,
      startsAt: fromDateTimeLocal(values.startsAt),
      endsAt: fromDateTimeLocal(values.endsAt),
    },
  };
}

export function validateBanner(values: BannerFormValues): BannerValidation {
  const errors: BannerErrors = {};
  const altEn = values.altEn.trim();
  const altAr = values.altAr.trim();

  if (!values.imageUrl) errors.imageUrl = "admin.offers.errors.image";
  if (!inRange(altEn, MAX_ALT)) errors.altEn = "admin.offers.errors.alt";
  if (!inRange(altAr, MAX_ALT)) errors.altAr = "admin.offers.errors.alt";
  if (!BANNER_LINKS.some((link) => link.value === values.link))
    errors.link = "admin.offers.errors.link";
  if (endsBeforeStart(values.startsAt, values.endsAt))
    errors.endsAt = "admin.offers.errors.dates";

  if (Object.keys(errors).length > 0) return { valid: false, errors };

  return {
    valid: true,
    data: {
      imagePath: values.imagePath,
      imageFull: values.imageFull,
      altEn,
      altAr,
      link: values.link || undefined,
      startsAt: fromDateTimeLocal(values.startsAt),
      endsAt: fromDateTimeLocal(values.endsAt),
    },
  };
}
