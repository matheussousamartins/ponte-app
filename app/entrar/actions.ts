"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  step: "email" | "code";
  email: string;
  next: string;
  error?: string;
  info?: string;
};

/** Só aceita caminhos internos (evita redirecionar para outro site). */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Passo 1: envia o código de acesso para o e-mail (cria a conta se for o primeiro acesso). */
export async function sendCode(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const next = safeNext(formData.get("next"));

  if (!EMAIL_RE.test(email)) {
    return { step: "email", email, next, error: "Digite um e-mail válido." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });

  if (error) {
    const tooMany = error.status === 429 || /rate limit/i.test(error.message);
    return {
      step: "email",
      email,
      next,
      error: tooMany
        ? "Muitos envios seguidos. Espere alguns minutos e tente de novo."
        : "Não foi possível enviar o código. Tente de novo em instantes.",
    };
  }

  return { step: "code", email, next, info: `Enviamos um código para ${email}.` };
}

/** Passo 2: confere o código digitado e abre a sessão. */
export async function verifyCode(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const token = String(formData.get("token") ?? "").replace(/\D/g, "");
  const next = safeNext(formData.get("next"));

  if (token.length < 6) {
    return { step: "code", email, next, error: "Digite o código completo que chegou no e-mail." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.verifyOtp({ email, token, type: "email" });

  if (error || !data.user) {
    return { step: "code", email, next, error: "Código inválido ou expirado. Confira ou peça um novo." };
  }

  // Primeiro acesso: pergunta o nome antes de seguir.
  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile?.first_name) redirect("/boas-vindas");

  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/entrar");
}
