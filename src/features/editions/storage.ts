import { supabase } from "@/integrations/supabase/client";

export const EDITIONS_BUCKET = "editions";
// ~10 years — effectively permanent for a public newspaper archive.
const SIGNED_URL_TTL = 60 * 60 * 24 * 365 * 10;

export async function uploadEditionFile(path: string, file: Blob): Promise<void> {
  const { error } = await supabase.storage
    .from(EDITIONS_BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
}

export async function createSignedUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(EDITIONS_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL);
  if (error) throw error;
  return data.signedUrl;
}

export async function removeEditionFiles(paths: string[]): Promise<void> {
  const clean = paths.filter(Boolean);
  if (clean.length === 0) return;
  const { error } = await supabase.storage.from(EDITIONS_BUCKET).remove(clean);
  if (error) throw error;
}
