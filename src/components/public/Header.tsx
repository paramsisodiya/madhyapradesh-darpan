import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Newspaper, Languages } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { CityTabBar } from "./CityTabBar";
import { SocialLinks } from "./SocialLinks";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { useSiteSettings } from "@/features/queries";
import { useLang } from "@/lib/i18n";
import { formatLongDate, todayISO } from "@/lib/format";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", hi: "होम", en: "Home" },
  { to: "/archive", hi: "आर्काइव", en: "Archive" },
  { to: "/about", hi: "हमारे बारे में", en: "About" },
  { to: "/contact", hi: "संपर्क", en: "Contact" },
] as const;

export function Header() {
  const { t, lang, toggle } = useLang();
  const { data: settings } = useSiteSettings();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top bar */}
      <div className="hidden sm:block bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-1.5">
          <p className="text-xs font-medium tracking-wide">
            {formatLongDate(todayISO(), lang)}
          </p>
          <SocialLinks
            settings={settings}
            className="hidden sm:flex"
            iconClassName="text-primary-foreground"
          />
        </div>
      </div>

      {/* Main row */}
      <div className="border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-4 px-3 md:h-[72px]">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label={t("मुख्य", "Main")}>
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "text-primary" }}
              >
                {t(item.hi, item.en)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggle}
              className="gap-1.5 px-2"
              aria-label={t("भाषा बदलें", "Change language")}
            >
              <Languages className="h-4 w-4" />
              <span className="text-xs font-semibold">{lang === "hi" ? "EN" : "हिं"}</span>
            </Button>

            <Button asChild size="sm" className="hidden gap-1.5 sm:inline-flex">
              <Link to="/" search={{}}>
                <Newspaper className="h-4 w-4" />
                {t("आज का ई-पेपर", "Today's Edition")}
              </Link>
            </Button>

            {/* Mobile menu */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" aria-label={t("मेन्यू", "Menu")}>
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-72">
                <SheetTitle className="sr-only">{t("मेन्यू", "Menu")}</SheetTitle>
                <div className="mb-6 mt-2">
                  <Logo />
                </div>
                <nav className="flex flex-col gap-1" aria-label={t("मुख्य", "Main")}>
                  {NAV.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      activeOptions={{ exact: item.to === "/" }}
                      className={cn(
                        "rounded-md px-3 py-2.5 text-base font-medium text-foreground/80 hover:bg-secondary",
                      )}
                      activeProps={{ className: "bg-secondary text-primary" }}
                    >
                      {t(item.hi, item.en)}
                    </Link>
                  ))}
                </nav>
                <div className="mt-6 border-t border-border pt-4">
                  <SocialLinks settings={settings} iconClassName="text-foreground hover:bg-secondary" />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <CityTabBar />
    </header>
  );
}
