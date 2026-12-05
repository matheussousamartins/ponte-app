"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth-config";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = {
  /** Valores para preencher de novo o formulário depois de um erro. */
  email?: string;
  firstName?: string;
  error?: string;
  /** Mensagem de sucesso (ex.: "confirme seu e-mail"). */
  info?: string;
  /** Login recusado porque o e-mail ainda não foi confirmado: mostra "reenviar confirmação". */
  needsConfirmation?: boolean;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Só aceita caminhos internos (evita redirecionar para outro site). */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

function readEmail(formData: FormData) {
  return String(formData.get("email") ?? "").trim().toLowerCase();
}

/** Endereço do site, para os links que vão nos e-mails (precisa estar nas Redirect URLs do Supabase). */
async function siteOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Link de confirmação que volta para /auth/confirm e depois segue para `next`. */
async function confirmUrl(next: string) {
  return `${await siteOrigin()}/auth/confirm?next=${encodeURIComponent(next)}`;
}

function rateLimited(error: { code?: string; status?: number }) {
  return error.code === "over_email_send_rate_limit" || error.status === 429;
}

/** Depois de entrar: quem ainda não tem nome passa por /boas-vindas. */
async function redirectAfterLogin(supabase: SupabaseClient, userId: string, next: string): Promise<never> {
  const { data: profile } = await supabase.from("profiles").select("first_name").eq("id", userId).maybeSingle();
  redirect(profile?.first_name ? next : "/boas-vindas");
}

// E-mail e senha ----------------------------------------------------------------------------------

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = readEmail(formData);
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!EMAIL_RE.test(email) || !password) {
    return { email, error: "Digite seu e-mail e sua senha." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        email,
        needsConfirmation: true,
        error: "Falta confirmar seu e-mail. Abra o link que enviamos no cadastro.",
      };
    }
    if (error.code === "invalid_credentials") return { email, error: "E-mail ou senha incorretos." };
    if (rateLimited(error)) return { email, error: "Muitas tentativas. Espere alguns minutos e tente de novo." };
    return { email, error: "Não foi possível entrar agora. Tente de novo em instantes." };
  }

  return redirectAfterLogin(supabase, data.user.id, next);
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const firstName = String(formData.get("firstName") ?? "").trim().replace(/\s+/g, " ");
  const email = readEmail(formData);
  const password = String(formData.get("password") ?? "");
  const keep = { email, firstName };

  if (!firstName) return { ...keep, error: "Digite como você quer ser chamado." };
  if (firstName.length > 60) return { ...keep, error: "Use um nome mais curto (até 60 letras)." };
  if (!EMAIL_RE.test(email)) return { ...keep, error: "Digite um e-mail válido." };
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { ...keep, error: `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.` };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Vai para o perfil pelo gatilho handle_new_user (supabase/migrations/0002).
      data: { first_name: firstName },
      emailRedirectTo: await confirmUrl("/"),
    },
  });

  if (error) {
    if (error.code === "weak_password") {
      return { ...keep, error: "Senha fraca. Misture letras, números e símbolos, ou use uma frase." };
    }
    if (error.code === "user_already_exists") {
      return { ...keep, error: "Já existe uma conta com este e-mail. Entre com a sua senha." };
    }
    if (error.code === "email_address_invalid") return { ...keep, error: "Este e-mail não é aceito." };
    if (rateLimited(error)) return { ...keep, error: "Muitos cadastros seguidos. Espere alguns minutos." };
    return { ...keep, error: "Não foi possível criar a conta agora. Tente de novo em instantes." };
  }

  // Confirmação de e-mail desligada no Supabase: a sessão já vem aberta.
  if (data.session) redirect("/");

  // Mesma mensagem se o e-mail já tiver conta (o Supabase não revela isso, para proteger os usuários).
  return {
    email,
    info: `Quase lá! Enviamos um link de confirmação para ${email}. Abra o link para ativar a conta.`,
  };
}

/** Reenvia o e-mail de confirmação do cadastro. */
export async function resendConfirmation(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = readEmail(formData);
  if (!EMAIL_RE.test(email)) return { email, error: "Digite um e-mail válido." };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: await confirmUrl("/") },
  });

  if (error) {
    return {
      email,
      needsConfirmation: true,
      error: rateLimited(error)
        ? "Muitos envios seguidos. Espere alguns minutos e tente de novo."
        : "Não foi possível reenviar agora. Tente de novo em instantes.",
    };
  }
  return { email, info: `Reenviamos o link de confirmação para ${email}.` };
}

// Link mágico (desligado; veja lib/auth-config.ts) -------------------------------------------------

/** Envia um link de acesso por e-mail. Cria a conta se for o primeiro acesso. */
export async function sendMagicLink(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = readEmail(formData);
  const next = safeNext(formData.get("next"));
  if (!EMAIL_RE.test(email)) return { email, error: "Digite um e-mail válido." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true, emailRedirectTo: await confirmUrl(next) },
  });

  if (error) {
    return {
      email,
      error: rateLimited(error)
        ? "Muitos envios seguidos. Espere alguns minutos e tente de novo."
        : "Não foi possível enviar o link. Tente de novo em instantes.",
    };
  }
  return { email, info: `Enviamos um link de acesso para ${email}. Abra no mesmo navegador.` };
}

// Sair --------------------------------------------------------------------------------------------

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/entrar");
}
