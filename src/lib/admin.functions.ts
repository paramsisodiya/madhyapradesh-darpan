import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * First-admin bootstrap. Grants the "admin" role to the calling authenticated
 * user ONLY when no admin exists yet. Safe to call repeatedly — it becomes a
 * no-op once the first admin is established, so it cannot be used to escalate
 * privileges afterwards.
 */
export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { count, error: countError } = await supabaseAdmin
      .from("user_roles")
      .select("*", { count: "exact", head: true })
      .eq("role", "admin");
    if (countError) throw countError;

    if ((count ?? 0) > 0) {
      return { granted: false as const, reason: "admin_exists" as const };
    }

    const { error: insertError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: context.userId, role: "admin" });
    if (insertError) throw insertError;

    return { granted: true as const, reason: "bootstrapped" as const };
  });
