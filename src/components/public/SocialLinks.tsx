import { Facebook, Instagram, MessageCircle, Twitter, Mail } from "lucide-react";
import type { SiteSettings } from "@/types";
import { cn } from "@/lib/utils";

interface SocialLinksProps {
  settings?: SiteSettings | null;
  className?: string;
  iconClassName?: string;
}

export function SocialLinks({ settings, className, iconClassName }: SocialLinksProps) {
  if (!settings) return null;
  const links = [
    { url: settings.social_facebook, Icon: Facebook, label: "Facebook" },
    { url: settings.social_twitter, Icon: Twitter, label: "X (Twitter)" },
    { url: settings.social_whatsapp, Icon: MessageCircle, label: "WhatsApp" },
    { url: settings.social_instagram, Icon: Instagram, label: "Instagram" },
    { url: settings.email ? `mailto:${settings.email}` : null, Icon: Mail, label: "Email" },
  ].filter((l) => l.url);

  if (links.length === 0) return null;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {links.map(({ url, Icon, label }) => (
        <a
          key={label}
          href={url as string}
          target={url?.startsWith("mailto:") ? undefined : "_blank"}
          rel="noopener noreferrer"
          aria-label={label}
          className={cn(
            "inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/15",
            iconClassName,
          )}
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
