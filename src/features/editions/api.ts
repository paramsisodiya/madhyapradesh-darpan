import { supabase } from "@/integrations/supabase/client";
import type { TablesUpdate } from "@/integrations/supabase/types";
import type { Edition, EditionStatus } from "@/types";
import {
  createSignedUrl,
  removeEditionFiles,
  uploadEditionFile,
} from "./storage";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Public: today's published editions across all cities (for the hero strip). */
export async function fetchTodaysEditions(): Promise<Edition[]> {
  const { data, error } = await supabase
    .from("editions")
    .select("*")
    .eq("status", "published")
    .eq("edition_date", todayISO())
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Edition[];
}

export interface EditionFilters {
  citySlug?: string | null;
  date?: string | null;
  limit?: number;
  offset?: number;
  includeDrafts?: boolean;
}

/** Public/admin: filtered edition list, newest first. */
export async function fetchEditions(filters: EditionFilters = {}): Promise<Edition[]> {
  let query = supabase.from("editions").select("*");
  if (!filters.includeDrafts) query = query.eq("status", "published");
  if (filters.citySlug) query = query.eq("city_slug", filters.citySlug);
  if (filters.date) query = query.eq("edition_date", filters.date);
  query = query
    .order("edition_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (typeof filters.offset === "number" && typeof filters.limit === "number") {
    query = query.range(filters.offset, filters.offset + filters.limit - 1);
  } else if (typeof filters.limit === "number") {
    query = query.limit(filters.limit);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Edition[];
}

/** Public: latest published edition for a city + date (viewer entry point). */
export async function fetchEditionByCityDate(
  citySlug: string,
  date: string,
): Promise<Edition | null> {
  const { data, error } = await supabase
    .from("editions")
    .select("*")
    .eq("city_slug", citySlug)
    .eq("edition_date", date)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as Edition) ?? null;
}

export async function fetchEditionById(id: string): Promise<Edition | null> {
  const { data, error } = await supabase
    .from("editions")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as Edition) ?? null;
}

/** Admin: recent editions for the dashboard/manage list. */
export async function fetchAdminEditions(limit?: number): Promise<Edition[]> {
  let query = supabase
    .from("editions")
    .select("*")
    .order("edition_date", { ascending: false })
    .order("created_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Edition[];
}

export interface CreateEditionInput {
  cityId: string;
  cityNameEn: string;
  citySlug: string;
  date: string;
  label: string | null;
  status: EditionStatus;
  pdfFile: File;
  thumbnailBlob: Blob;
  pageCount: number;
}

export async function createEdition(input: CreateEditionInput): Promise<Edition> {
  const id = crypto.randomUUID();
  const base = `${input.cityId}/${input.date}/${id}`;
  const pdfPath = `${base}/original.pdf`;
  const thumbPath = `${base}/thumbnail.jpg`;

  await uploadEditionFile(pdfPath, input.pdfFile);
  await uploadEditionFile(thumbPath, input.thumbnailBlob);

  const [pdfUrl, thumbUrl] = await Promise.all([
    createSignedUrl(pdfPath),
    createSignedUrl(thumbPath),
  ]);

  const { data, error } = await supabase
    .from("editions")
    .insert({
      id,
      city_id: input.cityId,
      city_name_en: input.cityNameEn,
      city_slug: input.citySlug,
      edition_date: input.date,
      label: input.label,
      pdf_url: pdfUrl,
      pdf_storage_path: pdfPath,
      thumbnail_url: thumbUrl,
      thumbnail_storage_path: thumbPath,
      page_count: input.pageCount,
      file_size_bytes: input.pdfFile.size,
      status: input.status,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Edition;
}

export interface UpdateEditionInput {
  cityId: string;
  cityNameEn: string;
  citySlug: string;
  date: string;
  label: string | null;
  status: EditionStatus;
  pdfFile?: File | null;
  thumbnailBlob?: Blob | null;
  pageCount?: number;
}

export async function updateEdition(
  existing: Edition,
  input: UpdateEditionInput,
): Promise<Edition> {
  const base = `${input.cityId}/${input.date}/${existing.id}`;
  const patch: TablesUpdate<"editions"> = {
    city_id: input.cityId,
    city_name_en: input.cityNameEn,
    city_slug: input.citySlug,
    edition_date: input.date,
    label: input.label,
    status: input.status,
  };

  if (input.pdfFile) {
    const pdfPath = `${base}/original.pdf`;
    await uploadEditionFile(pdfPath, input.pdfFile);
    patch.pdf_url = await createSignedUrl(pdfPath);
    patch.pdf_storage_path = pdfPath;
    patch.file_size_bytes = input.pdfFile.size;
    if (typeof input.pageCount === "number") patch.page_count = input.pageCount;
  }
  if (input.thumbnailBlob) {
    const thumbPath = `${base}/thumbnail.jpg`;
    await uploadEditionFile(thumbPath, input.thumbnailBlob);
    patch.thumbnail_url = await createSignedUrl(thumbPath);
    patch.thumbnail_storage_path = thumbPath;
  }

  const { data, error } = await supabase
    .from("editions")
    .update(patch)
    .eq("id", existing.id)
    .select()
    .single();
  if (error) throw error;
  return data as Edition;
}

export async function deleteEdition(edition: Edition): Promise<void> {
  const { error } = await supabase.from("editions").delete().eq("id", edition.id);
  if (error) throw error;
  await removeEditionFiles([
    edition.pdf_storage_path,
    edition.thumbnail_storage_path ?? "",
  ]).catch(() => {
    /* storage cleanup is best-effort */
  });
}

export async function countTodaysEditions(): Promise<number> {
  const { count, error } = await supabase
    .from("editions")
    .select("*", { count: "exact", head: true })
    .eq("edition_date", todayISO());
  if (error) throw error;
  return count ?? 0;
}
