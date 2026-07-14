import { Link, useSearch } from "@tanstack/react-router";
import { useActiveCities } from "@/features/queries";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function CityTabBar() {
  const { data: cities } = useActiveCities();
  const { t } = useLang();
  // Read the active city filter from the URL if present (home/archive).
  const search = useSearch({ strict: false }) as { city?: string };
  const activeCity = search?.city ?? null;

  return (
    <nav
      aria-label={t("शहर", "Cities")}
      className="border-b border-border bg-card"
    >
      <div className="mx-auto max-w-7xl px-3">
        <div className="no-scrollbar flex snap-x items-stretch gap-1 overflow-x-auto">
          <TabLink to="/" active={!activeCity} label={t("सभी शहर", "All Cities")} />
          {cities?.map((city) => (
            <TabLink
              key={city.id}
              to="/"
              search={{ city: city.slug }}
              active={activeCity === city.slug}
              label={t(city.name_hi, city.name_en)}
            />
          ))}
        </div>
      </div>
    </nav>
  );
}

function TabLink({
  to,
  search,
  active,
  label,
}: {
  to: string;
  search?: Record<string, string>;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      to={to}
      search={search ?? {}}
      className={cn(
        "relative shrink-0 snap-start whitespace-nowrap px-3.5 py-2.5 text-sm font-medium transition-colors",
        active
          ? "text-primary"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
      <span
        className={cn(
          "absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary transition-opacity",
          active ? "opacity-100" : "opacity-0",
        )}
      />
    </Link>
  );
}
