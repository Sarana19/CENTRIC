import { useLanguage } from "../../../core/hooks/useLanguage"
import { SOCIAL_LINKS } from "../../../core/constants/contact"

export default function SocialLinks() {
  const { t } = useLanguage()

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="font-label text-caption uppercase tracking-[0.2em] text-muted">
        {t("contact.social")}
      </p>
      <ul className="flex flex-wrap justify-center gap-3">
        {SOCIAL_LINKS.map(({ name, url, icon: Icon }) => (
          <li key={name}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={name}
              className="grid size-10 place-items-center bg-panel text-ink transition-colors hover:bg-primary hover:text-white"
            >
              <Icon size={18} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}