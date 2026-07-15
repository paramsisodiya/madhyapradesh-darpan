import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { EditionGrid } from "@/components/public/EditionGrid";
import { FilterBar, type FilterValue } from "@/components/public/FilterBar";
import { Button } from "@/components/ui/button";
import { useActiveCities, useEditions, useTodaysEditions } from "@/features/queries";
import { useLang } from "@/lib/i18n";
import { formatLongDate, todayISO } from "@/lib/format";

interface HomeSearch {
  city?: string;
  date?: string;
}

export const Route = createFileRoute("/_public/")({
  validateSearch: (search: Record<string, unknown>): HomeSearch => ({
    city: typeof search.city === "string" ? search.city : undefined,
    date: typeof search.date === "string" ? search.date : undefined,
  }),
  component: HomePage,
});

function HomePage() {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const { city, date } = Route.useSearch();
  const { data: cities } = useActiveCities();

  const { data: todays, isLoading: todaysLoading } = useTodaysEditions();
  const { data: filtered, isLoading: filteredLoading } = useEditions({
    citySlug: city ?? null,
    date: date ?? null,
    limit: 16,
  });

  const activeCity = cities?.find((c) => c.slug === city);
  const heroTodays = city ? todays?.filter((e) => e.city_slug === city) : todays;

  const handleApply = (next: FilterValue) => {
    navigate({
      to: "/",
      search: {
        city: next.city ?? undefined,
        date: next.date ?? undefined,
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      {/* Hero */}
      <section aria-labelledby="today-heading">
        <div className="masthead-rule flex flex-wrap items-end justify-between gap-2 pb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              {formatLongDate(todayISO(), lang)}
            </p>
            <h1
              id="today-heading"
              className="mt-1 text-3xl font-extrabold text-foreground md:text-4xl"
            >
              {activeCity
                ? t(`${activeCity.name_hi} — आज का ई-पेपर`, `${activeCity.name_en} — Today's Edition`)
                : t("आज का ई-पेपर", "Today's E-Paper")}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            {t("हर खबर, सच्चाई के साथ | हर कदम, प्रदेश के विकास के साथ", "Every news with truth | Every step with the state's development")}
          </p>
        </div>

        <div className="mt-6">
          <EditionGrid
            editions={heroTodays}
            loading={todaysLoading}
            emptyText={t(
              "आज का ई-पेपर अभी अपलोड नहीं हुआ है। कृपया थोड़ी देर बाद देखें।",
              "Today's edition hasn't been uploaded yet. Please check back soon.",
            )}
          />
        </div>
      </section>

      {/* Filter */}
      <section aria-label={t("ई-पेपर खोजें", "Find editions")} className="mt-10">
        <FilterBar value={{ city: city ?? null, date: date ?? null }} onApply={handleApply} />
      </section>

      {/* Filtered / recent grid */}
      <section aria-labelledby="editions-heading" className="mt-6">
        <h2 id="editions-heading" className="mb-4 text-xl font-bold text-foreground">
          {city || date ? t("परिणाम", "Results") : t("हाल के ई-पेपर", "Recent Editions")}
        </h2>
        <EditionGrid editions={filtered} loading={filteredLoading} />
      </section>

      {/* Archive preview */}
      <section className="mt-12 rounded-2xl border border-border bg-card p-6 text-center shadow-[var(--shadow-card)] md:p-8">
        <h2 className="text-xl font-bold text-foreground">
          {t("पुराने ई-पेपर पढ़ें", "Browse Past Editions")}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          {t(
            "किसी भी शहर और तारीख़ का पुराना ई-पेपर हमारे आर्काइव में खोजें।",
            "Find any city's past edition by date in our full archive.",
          )}
        </p>
        <Button asChild className="mt-4 gap-1.5">
          <Link to="/archive">
            {t("पूरा आर्काइव देखें", "View Full Archive")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </section>
    </div>
  );
}
