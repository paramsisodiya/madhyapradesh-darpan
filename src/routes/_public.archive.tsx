import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { EditionGrid } from "@/components/public/EditionGrid";
import { FilterBar, type FilterValue } from "@/components/public/FilterBar";
import { Button } from "@/components/ui/button";
import { fetchEditions } from "@/features/editions/api";
import { useQuery } from "@tanstack/react-query";
import { useLang } from "@/lib/i18n";

interface ArchiveSearch {
  city?: string;
  date?: string;
}

const PAGE_SIZE = 16;

export const Route = createFileRoute("/_public/archive")({
  validateSearch: (search: Record<string, unknown>): ArchiveSearch => ({
    city: typeof search.city === "string" ? search.city : undefined,
    date: typeof search.date === "string" ? search.date : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Archive — Madhya Pradesh Darpan | पुराने ई-पेपर" },
      {
        name: "description",
        content: "मध्य प्रदेश दर्पण के पुराने ई-पेपर ई-पेपर — शहर और तारीख़ के अनुसार खोजें।",
      },
      { property: "og:title", content: "Archive — Madhya Pradesh Darpan" },
      {
        property: "og:description",
        content: "Browse past e-paper editions of Madhya Pradesh Darpan by city and date.",
      },
      { property: "og:url", content: "/archive" },
    ],
    links: [{ rel: "canonical", href: "/archive" }],
  }),
  component: ArchivePage,
});

function ArchivePage() {
  const { t } = useLang();
  const navigate = useNavigate();
  const { city, date } = Route.useSearch();
  const [limit, setLimit] = useState(PAGE_SIZE);

  const { data, isLoading } = useQuery({
    queryKey: ["editions", "archive", city, date, limit],
    queryFn: () =>
      fetchEditions({
        citySlug: city ?? null,
        date: date ?? null,
        limit: limit + 1, // fetch one extra to detect "has more"
      }),
  });

  const hasMore = (data?.length ?? 0) > limit;
  const editions = data?.slice(0, limit);

  const handleApply = (next: FilterValue) => {
    setLimit(PAGE_SIZE);
    navigate({
      to: "/archive",
      search: { city: next.city ?? undefined, date: next.date ?? undefined },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="masthead-rule pb-3">
        <h1 className="text-3xl font-extrabold text-foreground md:text-4xl">
          {t("आर्काइव", "Archive")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("शहर और तारीख़ के अनुसार पुराने ई-पेपर खोजें।", "Find past editions by city and date.")}
        </p>
      </div>

      <div className="mt-6">
        <FilterBar value={{ city: city ?? null, date: date ?? null }} onApply={handleApply} />
      </div>

      <div className="mt-8">
        <EditionGrid editions={editions} loading={isLoading} />
      </div>

      {hasMore ? (
        <div className="mt-8 flex justify-center">
          <Button variant="outline" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
            {t("और देखें", "Load More")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
