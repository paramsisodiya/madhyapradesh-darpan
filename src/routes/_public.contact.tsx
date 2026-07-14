import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings } from "@/features/queries";
import { useLang } from "@/lib/i18n";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(1).max(1000),
});

export const Route = createFileRoute("/_public/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Madhya Pradesh Darpan | संपर्क करें" },
      {
        name: "description",
        content: "मध्य प्रदेश दर्पण से संपर्क करें — पता, फ़ोन, ईमेल और संदेश भेजें।",
      },
      { property: "og:title", content: "Contact — Madhya Pradesh Darpan" },
      { property: "og:description", content: "Get in touch with Madhya Pradesh Darpan." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useLang();
  const { data: settings } = useSiteSettings();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        fieldErrors[issue.path[0] as string] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const { error } = await supabase.from("contact_submissions").insert(result.data);
      if (error) throw error;
      toast.success(t("संदेश भेज दिया गया। धन्यवाद!", "Message sent. Thank you!"));
      setForm({ name: "", email: "", message: "" });
    } catch {
      toast.error(
        t("संदेश भेजने में समस्या हुई। पुनः प्रयास करें।", "Could not send your message. Please try again."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="masthead-rule pb-3">
        <h1 className="text-3xl font-extrabold text-foreground md:text-4xl">
          {t("संपर्क करें", "Contact Us")}
        </h1>
      </div>

      <div className="mt-8 grid gap-10 md:grid-cols-2">
        {/* Details */}
        <div className="space-y-5">
          {settings?.owner_name ? (
            <p className="text-lg font-semibold text-foreground">{settings.owner_name}</p>
          ) : null}
          {settings?.address ? (
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p className="text-sm text-foreground/90">{settings.address}</p>
            </div>
          ) : null}
          {settings?.phone ? (
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 shrink-0 text-primary" />
              <a href={`tel:${settings.phone}`} className="text-sm text-foreground/90 hover:text-primary">
                {settings.phone}
                {settings.landline ? ` · ${settings.landline}` : ""}
              </a>
            </div>
          ) : null}
          {settings?.email ? (
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 shrink-0 text-primary" />
              <a href={`mailto:${settings.email}`} className="text-sm text-foreground/90 hover:text-primary">
                {settings.email}
              </a>
            </div>
          ) : null}
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-[var(--shadow-card)]"
          noValidate
        >
          <div className="space-y-1.5">
            <Label htmlFor="name">{t("नाम", "Name")}</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              maxLength={100}
            />
            {errors.name ? <p className="text-xs text-destructive">{t("कृपया अपना नाम दर्ज करें।", "Please enter your name.")}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">{t("ईमेल", "Email")}</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              maxLength={255}
            />
            {errors.email ? <p className="text-xs text-destructive">{t("मान्य ईमेल दर्ज करें।", "Enter a valid email.")}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="message">{t("संदेश", "Message")}</Label>
            <Textarea
              id="message"
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              maxLength={1000}
            />
            {errors.message ? <p className="text-xs text-destructive">{t("कृपया संदेश लिखें।", "Please write a message.")}</p> : null}
          </div>
          <Button type="submit" className="w-full gap-1.5" disabled={submitting}>
            <Send className="h-4 w-4" />
            {submitting ? t("भेजा जा रहा है…", "Sending…") : t("संदेश भेजें", "Send Message")}
          </Button>
        </form>
      </div>
    </div>
  );
}
