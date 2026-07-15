import { useEffect, useState } from "react";
import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Settings as SettingsIcon,
  ShieldAlert,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/Logo";
import { useAuth } from "@/features/auth/useAuth";
import { claimFirstAdmin } from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminShell,
});

const NAV = [
  { to: "/admin", label: "Dashboard", labelHi: "डैशबोर्ड", icon: LayoutDashboard, exact: true },
  { to: "/admin/editions", label: "Editions", labelHi: "ई-पेपर", icon: FileText, exact: false },
  { to: "/admin/cities", label: "Cities", labelHi: "शहर", icon: MapPin, exact: false },
  { to: "/admin/messages", label: "Messages", labelHi: "संदेश", icon: Mail, exact: false },
  { to: "/admin/settings", label: "Settings", labelHi: "सेटिंग्स", icon: SettingsIcon, exact: false },
] as const;

function AdminShell() {
  const { user, isAdmin, signOut, recheckAdmin } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const claim = useServerFn(claimFirstAdmin);
  const [checking, setChecking] = useState(true);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    let active = true;
    (async () => {
      if (isAdmin) {
        if (active) setChecking(false);
        return;
      }
      // Attempt first-admin bootstrap (no-op if an admin already exists).
      try {
        const res = await claim({ data: undefined });
        if (res.granted) await recheckAdmin();
      } catch {
        /* ignore — non-admin will see the awaiting-access screen */
      }
      if (active) setChecking(false);
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  if (checking) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-muted/30">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-muted/30 px-4">
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-[var(--shadow-card)]">
          <ShieldAlert className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-4 text-lg font-semibold text-foreground">
            प्रतीक्षा में — Access Pending
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            आपके खाते ({user?.email}) को अभी प्रशासन अनुमति नहीं मिली है। किसी मौजूदा
            प्रशासक से संपर्क करें।
          </p>
          <Button variant="outline" className="mt-6 gap-2" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" />
            साइन आउट / Sign out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh bg-muted/20">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="border-b border-border px-5 py-4">
          <Logo className="h-8 w-auto" />
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground/70 hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                <span>
                  {item.labelHi} <span className="text-xs opacity-60">{item.label}</span>
                </span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-3">
          <Button variant="ghost" className="w-full justify-start gap-3" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" />
            साइन आउट
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top nav */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto border-b border-border bg-card px-3 py-2 md:hidden">
          {NAV.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-md px-2.5 py-1 text-[11px] font-medium",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.labelHi}
              </Link>
            );
          })}
        </div>

        <main className="flex-1 overflow-x-hidden p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
