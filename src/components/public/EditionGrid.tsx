import { Newspaper } from "lucide-react";
import type { Edition } from "@/types";
import { EditionCard } from "./EditionCard";
import { Loader } from "@/components/shared/Loader";
import { useLang } from "@/lib/i18n";

export function EditionGrid({
  editions,
  loading,
  emptyText,
}: {
  editions: Edition[] | undefined;
  loading?: boolean;
  emptyText?: string;
}) {
  const { t } = useLang();

  if (loading) return <Loader label={t("लोड हो रहा है…", "Loading…")} />;

  if (!editions || editions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card/50 py-16 text-center">
        <Newspaper className="h-10 w-10 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          {emptyText ?? t("इस चयन के लिए कोई ई-पेपर नहीं मिला।", "No editions found for this selection.")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {editions.map((e) => (
        <EditionCard key={e.id} edition={e} />
      ))}
    </div>
  );
}
