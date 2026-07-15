import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader } from "@/components/shared/Loader";
import { useAllCities } from "@/features/queries";
import {
  createCity,
  updateCity,
  deleteCity,
  countEditionsForCity,
} from "@/features/cities/api";
import { useLang } from "@/lib/i18n";
import type { City } from "@/types";

export const Route = createFileRoute("/_authenticated/admin/cities")({
  component: CitiesAdmin,
});

const empty = { name_en: "", name_hi: "", display_order: 0, is_active: true };

function CitiesAdmin() {
  const { t } = useLang();
  const queryClient = useQueryClient();
  const { data: cities, isLoading } = useAllCities();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<City | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<City | null>(null);
  const [deleting, setDeleting] = useState(false);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["cities"] });

  const openNew = () => {
    setEditing(null);
    setForm({ ...empty, display_order: (cities?.length ?? 0) + 1 });
    setOpen(true);
  };
  const openEdit = (c: City) => {
    setEditing(c);
    setForm({
      name_en: c.name_en,
      name_hi: c.name_hi,
      display_order: c.display_order,
      is_active: c.is_active,
    });
    setOpen(true);
  };

  const save = async () => {
    if (!form.name_en.trim() || !form.name_hi.trim()) {
      toast.error(t("दोनों नाम आवश्यक हैं", "Both names are required."));
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateCity(editing.id, form);
        toast.success(t("शहर अपडेट किया गया", "City updated."));
      } else {
        await createCity(form);
        toast.success(t("शहर जोड़ा गया", "City added."));
      }
      await invalidate();
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("त्रुटि", "Error."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const count = await countEditionsForCity(toDelete.id);
      if (count > 0) {
        toast.error(
          t(
            `इस शहर के ${count} ई-पेपर हैं। पहले उन्हें हटाएँ।`,
            `This city has ${count} edition(s). Remove them first.`,
          ),
        );
        setToDelete(null);
        return;
      }
      await deleteCity(toDelete.id);
      await invalidate();
      toast.success(t("शहर हटा दिया गया", "City deleted."));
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
        <h1 className="text-2xl font-bold text-foreground">{t("शहर प्रबंधन", "Cities")}</h1>
        <Button className="gap-2" onClick={openNew}>
          <Plus className="h-4 w-4" />
          {t("नया शहर", "New City")}
        </Button>
      </div>

      {isLoading ? (
        <Loader />
      ) : !cities || cities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 py-14 text-center text-sm text-muted-foreground">
          {t("अभी कोई शहर नहीं।", "No cities yet.")}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <tbody>
              {cities.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-0">
                  <td className="w-8 px-3 py-3 text-muted-foreground">
                    <GripVertical className="h-4 w-4" />
                  </td>
                  <td className="px-2 py-3">
                    <p className="font-medium text-foreground">{c.name_hi}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.name_en} · /{c.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">#{c.display_order}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        c.is_active
                          ? "rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary"
                          : "rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
                      }
                    >
                      {c.is_active ? t("सक्रिय", "Active") : t("निष्क्रिय", "Hidden")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="icon" variant="ghost" aria-label="edit" onClick={() => openEdit(c)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="delete"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setToDelete(c)}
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? t("शहर संपादित करें", "Edit City") : t("नया शहर", "New City")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name_hi">{t("नाम (हिंदी)", "Name (Hindi)")}</Label>
              <Input
                id="name_hi"
                value={form.name_hi}
                onChange={(e) => setForm({ ...form, name_hi: e.target.value })}
                placeholder="भोपाल"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="name_en">{t("नाम (अंग्रेज़ी)", "Name (English)")}</Label>
              <Input
                id="name_en"
                value={form.name_en}
                onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                placeholder="Bhopal"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="order">{t("क्रम", "Display order")}</Label>
              <Input
                id="order"
                type="number"
                value={form.display_order}
                onChange={(e) =>
                  setForm({ ...form, display_order: Number(e.target.value) || 0 })
                }
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <Label htmlFor="active">{t("सक्रिय (साइट पर दिखाएँ)", "Active (show on site)")}</Label>
              <Switch
                id="active"
                checked={form.is_active}
                onCheckedChange={(v) => setForm({ ...form, is_active: v })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
              {t("रद्द करें", "Cancel")}
            </Button>
            <Button onClick={save} disabled={saving}>
              {t("सहेजें", "Save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("शहर हटाएँ?", "Delete city?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("यह क्रिया वापस नहीं ली जा सकती।", "This action cannot be undone.")}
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
