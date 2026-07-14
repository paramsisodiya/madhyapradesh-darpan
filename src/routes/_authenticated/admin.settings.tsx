import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader } from "@/components/shared/Loader";
import { useSiteSettings } from "@/features/queries";
import { updateSiteSettings, type SiteSettingsInput } from "@/features/settings/api";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsAdmin,
});

type FormState = SiteSettingsInput;

const EMPTY: FormState = {
  tagline: "",
  owner_name: "",
  phone: "",
  landline: "",
  email: "",
  address: "",
  social_facebook: "",
  social_twitter: "",
  social_whatsapp: "",
  social_instagram: "",
  logo_url: "",
  favicon_url: "",
};

function SettingsAdmin() {
  const { t } = useLang();
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useSiteSettings();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        tagline: settings.tagline ?? "",
        owner_name: settings.owner_name ?? "",
        phone: settings.phone ?? "",
        landline: settings.landline ?? "",
        email: settings.email ?? "",
        address: settings.address ?? "",
        social_facebook: settings.social_facebook ?? "",
        social_twitter: settings.social_twitter ?? "",
        social_whatsapp: settings.social_whatsapp ?? "",
        social_instagram: settings.social_instagram ?? "",
        logo_url: settings.logo_url ?? "",
        favicon_url: settings.favicon_url ?? "",
      });
    }
  }, [settings]);

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      const payload: Partial<SiteSettingsInput> = {
        ...form,
        owner_name: form.owner_name || null,
        phone: form.phone || null,
        landline: form.landline || null,
        email: form.email || null,
        address: form.address || null,
        social_facebook: form.social_facebook || null,
        social_twitter: form.social_twitter || null,
        social_whatsapp: form.social_whatsapp || null,
        social_instagram: form.social_instagram || null,
        logo_url: form.logo_url || null,
        favicon_url: form.favicon_url || null,
      };
      await updateSiteSettings(payload);
      await queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      toast.success(t("सेटिंग्स सहेजी गईं", "Settings saved."));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("सहेजने में त्रुटि", "Save failed."));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-foreground">{t("साइट सेटिंग्स", "Site Settings")}</h1>

      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">
          {t("सामान्य", "General")}
        </h2>
        <div className="space-y-1.5">
          <Label htmlFor="tagline">{t("टैगलाइन", "Tagline")}</Label>
          <Input id="tagline" value={form.tagline} onChange={set("tagline")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="owner_name">{t("संपादक / स्वामी का नाम", "Editor / Owner name")}</Label>
          <Input id="owner_name" value={form.owner_name ?? ""} onChange={set("owner_name")} />
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">
          {t("संपर्क विवरण", "Contact details")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="phone">{t("मोबाइल", "Mobile")}</Label>
            <Input id="phone" value={form.phone ?? ""} onChange={set("phone")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="landline">{t("लैंडलाइन", "Landline")}</Label>
            <Input id="landline" value={form.landline ?? ""} onChange={set("landline")} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("ईमेल", "Email")}</Label>
          <Input id="email" type="email" value={form.email ?? ""} onChange={set("email")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="address">{t("कार्यालय का पता", "Office address")}</Label>
          <Textarea id="address" rows={3} value={form.address ?? ""} onChange={set("address")} />
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">
          {t("सोशल मीडिया", "Social media")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="fb">Facebook</Label>
            <Input id="fb" value={form.social_facebook ?? ""} onChange={set("social_facebook")} placeholder="https://" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tw">Twitter / X</Label>
            <Input id="tw" value={form.social_twitter ?? ""} onChange={set("social_twitter")} placeholder="https://" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="wa">WhatsApp</Label>
            <Input id="wa" value={form.social_whatsapp ?? ""} onChange={set("social_whatsapp")} placeholder="https://wa.me/…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ig">Instagram</Label>
            <Input id="ig" value={form.social_instagram ?? ""} onChange={set("social_instagram")} placeholder="https://" />
          </div>
        </div>
      </section>

      <Button className="gap-2" onClick={save} disabled={saving}>
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {t("सहेजें", "Save Settings")}
      </Button>
    </div>
  );
}
