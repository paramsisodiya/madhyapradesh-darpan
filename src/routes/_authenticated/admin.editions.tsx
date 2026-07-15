import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/shared/Loader";
import { EditionFormDialog } from "@/components/admin/EditionFormDialog";
import { useAdminEditions, useAllCities } from "@/features/queries";
import { deleteEdition } from "@/features/editions/api";
import { formatShortDate, formatFileSize } from "@/lib/format";
import { useLang } from "@/lib/i18n";
import type { Edition } from "@/types";

export const Route = createFileRoute("/_authenticated/admin/editions")({
  component: EditionsAdmin,
});

function EditionsAdmin() {
  const { t, lang } = useLang();
  const queryClient = useQueryClient();
  const { data: editions, isLoading } = useAdminEditions();
  const { data: cities } = useAllCities();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Edition | null>(null);
  const [toDelete, setToDelete] = useState<Edition | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (e: Edition) => {
    setEditing(e);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteEdition(toDelete);
      await queryClient.invalidateQueries({ queryKey: ["editions"] });
      toast.success(t("ई-पेपर हटा दिया गया", "Edition deleted."));
      setToDelete(null);
    } catch {
      toast.error(t("हटाने में त्रुटि", "Delete failed."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-foreground">{t("ई-पेपर प्रबंधन", "Editions")}</h1>
        <Button className="gap-2" onClick={openNew} disabled={!cities || cities.length === 0}>
          <Plus className="h-4 w-4" />
          {t("नया ई-पेपर", "New Edition")}
        </Button>
      </div>

      {(!cities || cities.length === 0) && !isLoading ? (
        <p className="rounded-lg border border-dashed border-border bg-card/50 p-4 text-sm text-muted-foreground">
          {t(
            "पहले कोई शहर जोड़ें, फिर ई-पेपर अपलोड करें।",
            "Add a city first, then upload editions.",
          )}
        </p>
      ) : null}

      {isLoading ? (
        <Loader />
      ) : !editions || editions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 py-14 text-center text-sm text-muted-foreground">
          {t("अभी कोई ई-पेपर नहीं।", "No editions yet.")}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">{t("शहर", "City")}</th>
                <th className="px-4 py-3">{t("दिनांक", "Date")}</th>
                <th className="px-4 py-3">{t("पृष्ठ", "Pages")}</th>
                <th className="px-4 py-3">{t("आकार", "Size")}</th>
                <th className="px-4 py-3">{t("स्थिति", "Status")}</th>
                <th className="px-4 py-3 text-right">{t("क्रिया", "Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {editions.map((e) => (
                <tr key={e.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium text-foreground">{e.city_name_en}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatShortDate(e.edition_date, lang)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{e.page_count}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatFileSize(e.file_size_bytes)}
                  </td>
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
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button asChild size="icon" variant="ghost" aria-label="view">
                        <a href={e.pdf_url} target="_blank" rel="noopener noreferrer">
                          <Eye className="h-4 w-4" />
                        </a>
                      </Button>
                      <Button asChild size="icon" variant="ghost" aria-label="download">
                        <a href={e.pdf_url} download target="_blank" rel="noopener noreferrer">
                          <Download className="h-4 w-4" />
                        </a>
                      </Button>
                      <Button size="icon" variant="ghost" aria-label="edit" onClick={() => openEdit(e)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="delete"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setToDelete(e)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <EditionFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        cities={cities ?? []}
        edition={editing}
      />

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("ई-पेपर हटाएँ?", "Delete edition?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "यह क्रिया वापस नहीं ली जा सकती। PDF और थंबनेल भी हट जाएँगे।",
                "This cannot be undone. The PDF and thumbnail will also be removed.",
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>{t("रद्द करें", "Cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(ev) => {
                ev.preventDefault();
                confirmDelete();
              }}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("हटाएँ", "Delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
