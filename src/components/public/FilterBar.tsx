import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CalendarIcon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useActiveCities, useEditionByCityDate } from "@/features/queries";
import { useLang } from "@/lib/i18n";
import { formatShortDate, parseISODate, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface FilterValue {
  city: string | null;
  date: string | null;
}

export function FilterBar({
  value,
  onApply,
  className,
}: {
  value: FilterValue;
  onApply: (next: FilterValue) => void;
  className?: string;
}) {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const { data: cities } = useActiveCities();

  const [city, setCity] = useState<string | null>(value.city);
  const [date, setDate] = useState<string | null>(value.date);
  const [page, setPage] = useState<string>("1");
  const [calOpen, setCalOpen] = useState(false);

  // When a city + date are chosen, look up the edition to populate page count.
  const { data: matched } = useEditionByCityDate(city ?? "", date ?? "");
  const pageOptions = useMemo(() => {
    const count = matched?.page_count ?? 0;
    return Array.from({ length: count }, (_, i) => String(i + 1));
  }, [matched]);

  const handleGo = () => {
    if (city && date && matched) {
      navigate({
        to: "/epaper/$city/$date/$page",
        params: { city, date, page: page || "1" },
      });
      return;
    }
    onApply({ city, date });
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 rounded-xl border border-border bg-card p-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center",
        className,
      )}
    >
      {/* Date */}
      <Popover open={calOpen} onOpenChange={setCalOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="justify-start gap-2 sm:w-48"
          >
            <CalendarIcon className="h-4 w-4 text-primary" />
            {date ? formatShortDate(date, lang) : t("तारीख़ चुनें", "Pick date")}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date ? parseISODate(date) : undefined}
            onSelect={(d) => {
              if (d) {
                const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
                setDate(iso);
              }
              setCalOpen(false);
            }}
            disabled={{ after: parseISODate(todayISO()) }}
            initialFocus
          />
        </PopoverContent>
      </Popover>

      {/* City */}
      <Select
        value={city ?? "all"}
        onValueChange={(v) => setCity(v === "all" ? null : v)}
      >
        <SelectTrigger className="sm:w-44">
          <SelectValue placeholder={t("शहर", "City")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("सभी शहर", "All Cities")}</SelectItem>
          {cities?.map((c) => (
            <SelectItem key={c.id} value={c.slug}>
              {t(c.name_hi, c.name_en)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Page (enabled once a matching edition exists) */}
      <Select value={page} onValueChange={setPage} disabled={pageOptions.length === 0}>
        <SelectTrigger className="sm:w-32">
          <SelectValue placeholder={t("पृष्ठ", "Page")} />
        </SelectTrigger>
        <SelectContent>
          {pageOptions.map((p) => (
            <SelectItem key={p} value={p}>
              {t("पृष्ठ", "Page")} {p}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button onClick={handleGo} className="gap-1.5 sm:ml-auto">
        <Search className="h-4 w-4" />
        {t("देखें", "Go")}
      </Button>
    </div>
  );
}
