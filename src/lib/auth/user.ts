import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string | null };

/**
 * Vrátí přihlášeného uživatele, nebo null.
 * getUser() se ptá přímo serveru Supabase, takže se mu dá věřit.
 * cache(): během jednoho načtení stránky se Supabase zeptá jen jednou
 * (dřív to bylo až 6× – hlavička, souhlas, data stránky…).
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? null };
});
