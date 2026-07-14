import { supabase } from "@/integrations/supabase/client";
import type { ContactSubmission } from "@/types";

/** Admin: all contact form submissions, newest first. */
export async function fetchSubmissions(): Promise<ContactSubmission[]> {
  const { data, error } = await supabase
    .from("contact_submissions")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ContactSubmission[];
}

export async function setSubmissionRead(id: string, isRead: boolean): Promise<void> {
  const { error } = await supabase
    .from("contact_submissions")
    .update({ is_read: isRead })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteSubmission(id: string): Promise<void> {
  const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
  if (error) throw error;
}
