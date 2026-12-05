import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Faltam NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY no .env.local (veja .env.example).",
    );
  }
  return { url, key };
}

/**
 * Cliente do Supabase para Server Components, Server Actions e Route Handlers.
 * Usa o login da pessoa (cookies), então as regras de acesso (RLS) do banco valem sempre.
 * Crie um novo a cada requisição; não guarde em variável global.
 */
export async function createClient() {
  const cookieStore = await cookies();
  // O Supabase lê o relógio (Date.now) para checar a validade do login. Com Cache Components, isso
  // precisa vir depois de io(), senão o Next tenta pré-renderizar a leitura. Em Server Actions e
  // Route Handlers, io() resolve na hora.
  await io();
  const { url, key } = supabaseEnv();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Chamado de um Server Component, que não pode gravar cookies.
          // Sem problema: o proxy.ts renova a sessão a cada requisição.
        }
      },
    },
  });
}

/** Id da pessoa logada, ou null. Valida o token (não confia só no cookie). */
export async function getUserId() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
}
