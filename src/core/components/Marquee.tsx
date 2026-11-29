interface MarqueeProps {
  readonly items: readonly string[]
  readonly textDir: "ltr" | "rtl"
  readonly repeat?: number
}

export default function Marquee({ items, textDir, repeat = 4 }: MarqueeProps) {
    const groups = Array.from({ length: repeat * 2 }, (_, i) => i)

  return (
    <div className="marquee overflow-hidden" dir="ltr">
      <div className="marquee-track">
        {groups.map((group) => (
          <ul key={group} aria-hidden={group > 0} className="flex shrink-0 items-center">
            {items.map((item, i) => (
              <li
                key={`${item}-${i}`}
                dir={textDir}
                className="flex items-center whitespace-nowrap"
              >
                <span>{item}</span>
                <span aria-hidden="true" className="mx-6 size-1 shrink-0 rounded-full bg-primary" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}