import { SOCIAL_LINKS } from "../constants/contact"

export default function SocialIcons({ className = "" }: Readonly<{ className?: string }>) {
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`}>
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
  )
}