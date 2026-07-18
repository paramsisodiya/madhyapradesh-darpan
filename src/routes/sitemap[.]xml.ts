import { createFileRoute } from "@tanstack/react-router";
import type { } from "@tanstack/react-start";

// Production domain
const BASE_URL = "https://madhyapradeshdarpan.in";

interface SitemapEntry {
  path: string;
  changefreq?: string;
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "hourly", priority: "1.0" },
          { path: "/archive", changefreq: "daily", priority: "0.8" },
          { path: "/about", changefreq: "monthly", priority: "0.4" },
          { path: "/contact", changefreq: "monthly", priority: "0.4" },
        ];

        try {
          const { createClient } = await import("@supabase/supabase-js");

          const supabase = createClient(
            process.env.SUPABASE_URL!,
            process.env.SUPABASE_PUBLISHABLE_KEY!,
            {
              auth: {
                persistSession: false,
                autoRefreshToken: false,
              },
            },
          );

          const { data } = await supabase
            .from("editions")
            .select("city_slug, edition_date")
            .eq("status", "published")
            .order("edition_date", { ascending: false })
            .limit(2000);

          for (const e of data ?? []) {
            entries.push({
              path: `/epaper/${e.city_slug}/${e.edition_date}/1`,
              changefreq: "never",
              priority: "0.6",
            });
          }
        } catch {
          // If Supabase is unavailable, still serve static URLs.
        }

        const urls = entries
          .map((e) =>
            [
              "  <url>",
              `    <loc>${BASE_URL}${e.path}</loc>`,
              e.changefreq
                ? `    <changefreq>${e.changefreq}</changefreq>`
                : null,
              e.priority
                ? `    <priority>${e.priority}</priority>`
                : null,
              "  </url>",
            ]
              .filter(Boolean)
              .join("\n"),
          )
          .join("\n");

        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          urls,
          "</urlset>",
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});