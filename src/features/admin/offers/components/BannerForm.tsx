import { useRef, useState, type FormEvent } from "react";
import { ChevronDown, ImagePlus, Loader2 } from "lucide-react";
import FormField from "../../../../core/components/FormField";
import SafeImage from "../../../../core/components/SafeImage";
import {
  IMAGE_ASPECT_CLASS,
  IMAGE_RATIO,
} from "../../../../core/constants/images";
import {
  BTN_OUTLINE,
  BTN_PRIMARY,
  INPUT_CLASS,
} from "../../../../core/constants/styles";
import { useLanguage } from "../../../../core/hooks/useLanguage";
import ImageCropDialog from "../../shared/components/ImageCropDialog";
import { BANNER_LINKS, MAX_ALT } from "../constants/offers";
import type { BannerErrors, BannerFormValues, SaveBannerInput } from "../types";
import { validateBanner } from "../utils/validateOffers";
import ScheduleFields from "./ScheduleFields";
import ConfirmDialog from "../../../../core/components/ConfirmDialog"
import { useUnsavedGuard } from "../../shared/hooks/useUnsavedGuard"
interface BannerFormProps {
  readonly title: string;
  readonly initial: BannerFormValues;
  readonly pending: boolean;
  readonly errorMessage: string | null;
  readonly onCancel: () => void;
  readonly onSave: (data: Omit<SaveBannerInput, "id">) => void;
}

const FIELD_ORDER: (keyof BannerFormValues)[] = [
  "imageUrl",
  "altEn",
  "altAr",
  "link",
  "endsAt",
];

export default function BannerForm({
  title,
  initial,
  pending,
  errorMessage,
  onCancel,
  onSave,
}: BannerFormProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<BannerErrors>({});
  const [cropFile, setCropFile] = useState<File | null>(null);
const snapshot = useRef(JSON.stringify(initial))
const isDirty = JSON.stringify(values) !== snapshot.current
const guard = useUnsavedGuard(isDirty, onCancel)
  function update(patch: Partial<BannerFormValues>) {
    setValues((prev) => ({ ...prev, ...patch }));
    setErrors((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(patch) as (keyof BannerFormValues)[])
        next[key] = undefined;
      return next;
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;

    const result = validateBanner(values);
    if (!result.valid) {
      setErrors(result.errors);
      const first = FIELD_ORDER.find((key) => result.errors[key]);
      if (first)
        requestAnimationFrame(() =>
          document.getElementById(`offer-${first}`)?.focus(),
        );
      return;
    }

    setErrors({});
    onSave(result.data);
  }

  const err = (key: keyof BannerFormValues) =>
    errors[key] ? t(errors[key]) : undefined;
  const aria = (key: keyof BannerFormValues) => ({
    id: `offer-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `offer-${key}-error` : undefined,
  });

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 border border-line bg-card p-6"
    >
      <h2 className="text-h4">{title}</h2>

      <FormField
        id="offer-imageUrl"
        label={t("admin.offers.banners.image")}
        required
        error={err("imageUrl")}
      >
        <div className="flex items-start gap-4">
          {values.imageUrl ? (
            <SafeImage
              src={values.imageUrl}
              alt=""
              className={`${IMAGE_ASPECT_CLASS} w-32 shrink-0 bg-panel object-cover`}
            />
          ) : (
            <div
              className={`${IMAGE_ASPECT_CLASS} grid w-32 shrink-0 place-items-center border border-dashed border-line text-muted`}
            >
              <ImagePlus size={24} />
            </div>
          )}

          <div>
            <button
              {...aria("imageUrl")}
              type="button"
              onClick={() => inputRef.current?.click()}
              className={BTN_OUTLINE}
            >
              {values.imageUrl
                ? t("admin.offers.banners.change")
                : t("admin.offers.banners.choose")}
            </button>
            <p className="mt-2 text-caption text-muted">
              {t("admin.offers.banners.imageHint").replace(
                "{{ratio}}",
                `${IMAGE_RATIO.width}:${IMAGE_RATIO.height}`,
              )}
            </p>
            {values.imageSizeKb !== undefined && (
              <p className="mt-1 text-caption text-muted">
                WebP · {values.imageSizeKb} KB
              </p>
            )}
          </div>
        </div>
      </FormField>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) setCropFile(file);
          e.target.value = "";
        }}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="offer-altEn"
          label={t("admin.offers.banners.altEn")}
          required
          error={err("altEn")}
        >
          <input
            {...aria("altEn")}
            type="text"
            maxLength={MAX_ALT}
            value={values.altEn}
            onChange={(e) => update({ altEn: e.target.value })}
            className={INPUT_CLASS}
          />
        </FormField>
        <FormField
          id="offer-altAr"
          label={t("admin.offers.banners.altAr")}
          required
          error={err("altAr")}
        >
          <input
            {...aria("altAr")}
            type="text"
            dir="rtl"
            maxLength={MAX_ALT}
            value={values.altAr}
            onChange={(e) => update({ altAr: e.target.value })}
            className={INPUT_CLASS}
          />
        </FormField>
      </div>
      <p className="-mt-3 text-caption text-muted">
        {t("admin.offers.banners.altHint")}
      </p>

      <FormField
        id="offer-link"
        label={t("admin.offers.banners.link")}
        error={err("link")}
      >
        <div className="relative">
          <select
            {...aria("link")}
            value={values.link}
            onChange={(e) => update({ link: e.target.value })}
            className={`${INPUT_CLASS} appearance-none pe-10`}
          >
            {BANNER_LINKS.map((link) => (
              <option key={link.value} value={link.value}>
                {t(link.labelKey)}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-muted"
          />
        </div>
      </FormField>

      <ScheduleFields
        startsAt={values.startsAt}
        endsAt={values.endsAt}
        endsError={err("endsAt")}
        onChange={update}
      />

      {errorMessage && (
        <p
          role="alert"
          className="border border-primary bg-primary/5 p-3 text-body-sm text-primary"
        >
          {errorMessage}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={guard.requestCancel}
          disabled={pending}
          className={BTN_OUTLINE}
        >
          {t("admin.offers.cancel")}
        </button>
        <button
          type="submit"
          disabled={pending}
          className={`${BTN_PRIMARY} gap-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-primary`}
        >
          {pending && <Loader2 size={16} className="animate-spin" />}
          {pending ? t("admin.offers.saving") : t("admin.offers.save")}
        </button>
      </div>

      {cropFile && (
        <ImageCropDialog
          file={cropFile}
          onCancel={() => setCropFile(null)}
          onConfirm={(result) => {
            update({
              imageUrl: result.previewUrl,
              imageFull: result.full,
              imageSizeKb: Math.round(result.full.size / 1024),
            });
            setCropFile(null);
          }}
        />
      )}
      <ConfirmDialog
  open={guard.dialogOpen}
  title={t("admin.offers.discardDialog.title")}
  message={t("admin.offers.discardDialog.message")}
  confirmLabel={t("admin.offers.discardDialog.confirm")}
  cancelLabel={t("admin.offers.discardDialog.keep")}
  onCancel={guard.keepEditing}
  onConfirm={guard.discard}
/>
    </form>
  );
}
