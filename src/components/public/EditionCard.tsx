import { Link } from "@tanstack/react-router";
import { Download, Eye, FileText } from "lucide-react";
import type { Edition } from "@/types";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { formatShortDate } from "@/lib/format";

export function EditionCard({ edition }: { edition: Edition }) {
  const { t, lang } = useLang();
  const title = edition.label || `${edition.city_name_en} ${t("ई-पेपर", "Edition")}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]">
      <Link
        to="/epaper/$city/$date/$page"
        params={{ city: edition.city_slug, date: edition.edition_date, page: "1" }}
        className="relative block aspect-[3/4] overflow-hidden bg-muted"
      >
        {edition.thumbnail_url ? (
          <img
            src={edition.thumbnail_url}
            alt={`${edition.city_name_en} newspaper edition, ${edition.edition_date}`}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <FileText className="h-10 w-10" />
          </div>
        )}
        <span className="absolute left-2.5 top-2.5 rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground shadow">
          {t(cityHi(edition), edition.city_name_en)}
        </span>
        {edition.status === "draft" ? (
          <span className="absolute right-2.5 top-2.5 rounded-md bg-foreground/80 px-2 py-0.5 text-xs font-semibold text-background">
            {t("ड्राफ़्ट", "Draft")}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="line-clamp-1 text-base font-semibold text-foreground">{title}</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {formatShortDate(edition.edition_date, lang)} · {edition.page_count}{" "}
          {t("पृष्ठ", "pages")}
        </p>
        <div className="mt-3 flex items-center gap-2">
          <Button asChild size="sm" className="flex-1 gap-1.5">
            <Link
              to="/epaper/$city/$date/$page"
              params={{ city: edition.city_slug, date: edition.edition_date, page: "1" }}
            >
              <Eye className="h-4 w-4" />
              {t("देखें", "View")}
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" aria-label={t("डाउनलोड", "Download")}>
            <a href={edition.pdf_url} download target="_blank" rel="noopener noreferrer">
              <Download className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}

// City Hindi name is denormalized only in English on editions; fall back gracefully.
function cityHi(edition: Edition): string {
  return edition.city_name_en;
}
