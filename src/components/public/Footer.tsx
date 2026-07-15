import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/shared/Logo";
import { SocialLinks } from "./SocialLinks";
import { useSiteSettings } from "@/features/queries";
import { useLang } from "@/lib/i18n";
import { Phone, Mail, MapPin } from "lucide-react";

const QUICK_LINKS = [
  { to: "/", hi: "होम", en: "Home" },
  { to: "/archive", hi: "आर्काइव", en: "Archive" },
  { to: "/about", hi: "हमारे बारे में", en: "About" },
  { to: "/contact", hi: "संपर्क", en: "Contact" },
] as const;

export function Footer() {
  const { data: settings } = useSiteSettings();
  const { t } = useLang();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-3">
        <div>
          <Logo linkTo={null} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {settings?.tagline ?? t("हर खबर, सच्चाई के साथ | हर कदम, प्रदेश के विकास के साथ", "Every news with truth | Every step with the state's development")}
          </p>
          <div className="mt-4">
            <SocialLinks
              settings={settings}
              iconClassName="text-foreground hover:bg-secondary"
            />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
            {t("त्वरित लिंक", "Quick Links")}
          </h3>
          <ul className="mt-4 space-y-2.5">
            {QUICK_LINKS.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {t(l.hi, l.en)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
            {t("संपर्क करें", "Contact")}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {settings?.owner_name ? (
              <li className="font-medium text-foreground">{settings.owner_name}</li>
            ) : null}
            {settings?.phone ? (
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <a href={`tel:${settings.phone}`} className="hover:text-primary">
                  {settings.phone}
                </a>
              </li>
            ) : null}
            {settings?.email ? (
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <a href={`mailto:${settings.email}`} className="hover:text-primary">
                  {settings.email}
                </a>
              </li>
            ) : null}
            {settings?.address ? (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{settings.address}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1 px-4 py-4 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {year} {t("मध्य प्रदेश दर्पण", "Madhya Pradesh Darpan")}.{" "}
            {t("सर्वाधिकार सुरक्षित।", "All rights reserved.")}
          </p>
          <p className="flex items-center gap-3">
            <span>{t("PrimeSoul Web Solutions द्वारा निर्मित", "Built by PrimeSoul Web Solutions")}</span>
            <Link to="/auth" className="opacity-60 hover:text-primary hover:opacity-100">
              {t("प्रशासन", "Admin")}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
