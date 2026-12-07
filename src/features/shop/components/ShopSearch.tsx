import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useDebouncedValue } from "../../../core/hooks/useDebouncedValue";
import { useLanguage } from "../../../core/hooks/useLanguage";

interface ShopSearchProps {
  readonly initialValue: string;
  readonly onChange: (value: string) => void;
}

export default function ShopSearch({
  initialValue,
  onChange,
}: ShopSearchProps) {
  const { t } = useLanguage();
  const [text, setText] = useState(initialValue);
  const debounced = useDebouncedValue(text, 300);
  const committed = useRef(initialValue);

  useEffect(() => {
    if (debounced === committed.current) return;
    committed.current = debounced;
    onChange(debounced);
  }, [debounced, onChange]);

  useEffect(() => {
    if (initialValue !== committed.current) {
      committed.current = initialValue;
      setText(initialValue);
    }
  }, [initialValue]);
  return (
    <label className="relative block w-full lg:w-72">
      <span className="sr-only">{t("shop.search")}</span>
      <Search
        size={16}
        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t("shop.searchPlaceholder")}
        className="w-full rounded-lg bg-panel py-2.5 pe-3 ps-9 text-body-sm outline-none ring-1 ring-transparent transition focus:ring-ink"
      />
    </label>
  );
}
