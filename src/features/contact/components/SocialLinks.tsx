import SocialIcons from "../../../core/components/SocialIcons"
import { useLanguage } from "../../../core/hooks/useLanguage"

export default function SocialLinks() {
  const { t } = useLanguage()

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="font-label text-caption uppercase tracking-[0.2em] text-muted">
        {t("contact.social")}
      </p>
      <SocialIcons className="justify-center" />
    </div>
  )
}