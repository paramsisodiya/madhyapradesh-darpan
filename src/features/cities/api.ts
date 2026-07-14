import { supabase } from "@/integrations/supabase/client";
import type { City } from "@/types";

/** Public: all active cities, ordered for nav/tabs/filters. */
export async function fetchActiveCities(): Promise<City[]> {
  const { data, error } = await supabase
    .from("cities")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("name_en", { ascending: true });
  if (error) throw error;
  return (data ?? []) as City[];
}

/** Admin: every city including inactive ones. */
export async function fetchAllCities(): Promise<City[]> {
  const { data, error } = await supabase
    .from("cities")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name_en", { ascending: true });
  if (error) throw error;
  return (data ?? []) as City[];
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface CityInput {
  name_en: string;
  name_hi: string;
  display_order: number;
  is_active: boolean;
}

export async function createCity(input: CityInput): Promise<City> {
  const { data, error } = await supabase
    .from("cities")
    .insert({ ...input, slug: slugify(input.name_en) })
    .select()
    .single();
  if (error) throw error;
  return data as City;
}

export async function updateCity(id: string, input: Partial<CityInput>): Promise<City> {
  const patch: Partial<CityInput> & { slug?: string } = { ...input };
  if (input.name_en) patch.slug = slugify(input.name_en);
  const { data, error } = await supabase
    .from("cities")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as City;
}

export async function deleteCity(id: string): Promise<void> {
  const { error } = await supabase.from("cities").delete().eq("id", id);
  if (error) throw error;
}

/** Count how many editions reference a city (used to warn before deletion). */
export async function countEditionsForCity(cityId: string): Promise<number> {
  const { count, error } = await supabase
    .from("editions")
    .select("*", { count: "exact", head: true })
    .eq("city_id", cityId);
  if (error) throw error;
  return count ?? 0;
}
