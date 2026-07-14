import { supabase } from "@/integrations/supabase/client";
import type { SiteSettings } from "@/types";

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", "main")
    .single();
  if (error) throw error;
  return data as SiteSettings;
}

export type SiteSettingsInput = Omit<SiteSettings, "id" | "updated_at">;

export async function updateSiteSettings(
  input: Partial<SiteSettingsInput>,
): Promise<SiteSettings> {
  const { data, error } = await supabase
    .from("site_settings")
    .update(input)
    .eq("id", "main")
    .select()
    .single();
  if (error) throw error;
  return data as SiteSettings;
}
