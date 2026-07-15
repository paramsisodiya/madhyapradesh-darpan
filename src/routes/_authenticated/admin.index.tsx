import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Mail, MapPin, PlusCircle, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminEditions, useAllCities, useSubmissions } from "@/features/queries";
import { formatShortDate, todayISO } from "@/lib/format";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

function StatCard({
  icon: Icon,
  value,
  label,
}: {
  icon: typeof FileText;
  value: number | string;
  label: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
      <Icon className="h-5 w-5 text-primary" />
      <p className="mt-3 text-2xl font-bold text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

function Dashboard() {
  const { t, lang } = useLang();
  const { data: editions } = useAdminEditions();
  const { data: cities } = useAllCities();
  const { data: submissions } = useSubmissions();

  const today = todayISO();
  const todaysCount = (editions ?? []).filter((e) => e.edition_date === today).length;
  const unread = (submissions ?? []).filter((s) => !s.is_read).length;
  const recent = (editions ?? []).slice(0, 6);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("डैशबोर्ड", "Dashboard")}</h1>
          <p className="text-sm text-muted-foreground">
            {formatShortDate(today, lang)}
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link to="/admin/editions">
            <Upload className="h-4 w-4" />
            {t("नया ई-पेपर अपलोड करें", "Upload Edition")}
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={FileText} value={todaysCount} label={t("आज के ई-पेपर", "Today's editions")} />
        <StatCard icon={FileText} value={editions?.length ?? 0} label={t("कुल ई-पेपर", "Total editions")} />
        <StatCard icon={MapPin} value={cities?.length ?? 0} label={t("शहर", "Cities")} />
        <StatCard icon={Mail} value={unread} label={t("अपठित संदेश", "Unread messages")} />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-foreground">
          {t("हाल के ई-पेपर", "Recent editions")}
        </h2>
        {recent.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card/50 py-14 text-center">
            <PlusCircle className="h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {t("अभी कोई ई-पेपर नहीं। पहला ई-पेपर अपलोड करें।", "No editions yet. Upload your first edition.")}
            </p>
            <Button asChild size="sm" variant="outline">
              <Link to="/admin/editions">{t("ई-पेपर प्रबंधन", "Manage editions")}</Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <table className="w-full text-sm">
              <tbody>
                {recent.map((e) => (
                  <tr key={e.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-medium text-foreground">{e.city_name_en}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatShortDate(e.edition_date, lang)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{e.page_count} {t("पृष्ठ", "pg")}</td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          e.status === "published"
                            ? "rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary"
                            : "rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
                        }
                      >
                        {e.status === "published" ? t("प्रकाशित", "Published") : t("ड्राफ़्ट", "Draft")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
