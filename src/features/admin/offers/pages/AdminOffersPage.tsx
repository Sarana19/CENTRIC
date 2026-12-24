import { useState } from "react";
import { useLanguage } from "../../../../core/hooks/useLanguage";
import type { TranslationKey } from "../../../../core/l10n";
import AdminPageHeader from "../../shared/components/AdminPageHeader";
import AnnouncementsPanel from "../components/AnnouncementsPanel";
import BannersPanel from "../components/BannersPanel";

const TABS = [
  { id: "messages", labelKey: "admin.offers.tabs.messages" },
  { id: "banners", labelKey: "admin.offers.tabs.banners" },
] as const satisfies readonly { id: string; labelKey: TranslationKey }[];

type TabId = (typeof TABS)[number]["id"];

export default function AdminOffersPage() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<TabId>("messages");

const [editing, setEditing] = useState(false);
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        eyebrow={t("admin.offers.eyebrow")}
        title={t("admin.offers.title")}
        subtitle={t("admin.offers.subtitle")}
      />

      <nav className="flex gap-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            disabled={editing && tab !== item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-2.5 font-label text-caption font-bold uppercase tracking-[0.12em] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              tab === item.id
                ? "bg-ink text-white"
                : "bg-panel text-muted hover:text-ink"
            }`}
          >
            {t(item.labelKey)}
          </button>
        ))}
      </nav>

      {tab === "messages" ? (
  <AnnouncementsPanel onEditingChange={setEditing} />
) : (
  <BannersPanel onEditingChange={setEditing} />
)}
    </div>
  );
}
