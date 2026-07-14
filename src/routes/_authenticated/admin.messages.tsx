import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/shared/Loader";
import { useSubmissions } from "@/features/queries";
import { setSubmissionRead, deleteSubmission } from "@/features/contact/api";
import { formatLongDate } from "@/lib/format";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/admin/messages")({
  component: MessagesAdmin,
});

function MessagesAdmin() {
  const { t, lang } = useLang();
  const queryClient = useQueryClient();
  const { data: submissions, isLoading } = useSubmissions();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["contact-submissions"] });

  const toggleRead = async (id: string, isRead: boolean) => {
    try {
      await setSubmissionRead(id, isRead);
      await invalidate();
    } catch {
      toast.error(t("अपडेट विफल", "Update failed."));
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteSubmission(id);
      await invalidate();
      toast.success(t("संदेश हटाया गया", "Message deleted."));
    } catch {
      toast.error(t("हटाने में त्रुटि", "Delete failed."));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">{t("संदेश", "Messages")}</h1>

      {isLoading ? (
        <Loader />
      ) : !submissions || submissions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 py-14 text-center text-sm text-muted-foreground">
          {t("अभी कोई संदेश नहीं।", "No messages yet.")}
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((s) => (
            <div
              key={s.id}
              className={
                "rounded-xl border bg-card p-4 shadow-[var(--shadow-card)] " +
                (s.is_read ? "border-border" : "border-primary/40")
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold text-foreground">
                    {!s.is_read ? (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                    ) : null}
                    {s.name}
                  </p>
                  <a
                    href={`mailto:${s.email}`}
                    className="text-sm text-muted-foreground hover:text-primary"
                  >
                    {s.email}
                  </a>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="toggle read"
                    onClick={() => toggleRead(s.id, !s.is_read)}
                  >
                    {s.is_read ? (
                      <Mail className="h-4 w-4" />
                    ) : (
                      <MailOpen className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="delete"
                    className="text-destructive hover:text-destructive"
                    onClick={() => remove(s.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-foreground/90">{s.message}</p>
              <p className="mt-3 text-xs text-muted-foreground">
                {formatLongDate(s.created_at.slice(0, 10), lang)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
