import { createClient, getUserId } from "@/lib/supabase/server";

export type Profile = { firstName: string | null };

/** Perfil da pessoa logada. */
export async function getProfile(): Promise<Profile | null> {
  const userId = await getUserId();
  if (!userId) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("first_name").eq("id", userId).maybeSingle();
  if (error) throw new Error(`Erro ao ler o perfil: ${error.message}`);
  return { firstName: data?.first_name ?? null };
}

export async function updateFirstName(firstName: string) {
  const userId = await getUserId();
  if (!userId) throw new Error("Sessão expirada.");

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ first_name: firstName }).eq("id", userId);
  if (error) throw new Error(`Erro ao salvar o nome: ${error.message}`);
}
