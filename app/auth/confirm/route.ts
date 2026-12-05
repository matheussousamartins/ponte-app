import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Destino dos links enviados por e-mail (confirmação de cadastro e, se ligado, link mágico).
 * Aceita os dois formatos do Supabase:
 * - ?token_hash=...&type=... (modelo de e-mail apontando para {{ .SiteURL }}/auth/confirm, recomendado)
 * - ?code=... (modelo padrão {{ .ConfirmationURL }}; só funciona no mesmo navegador do cadastro)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  const supabase = await createClient();
  let userId: string | undefined;

  if (tokenHash && type) {
    const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) userId = data.user?.id;
  } else if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) userId = data.user?.id;
  }

  if (!userId) return NextResponse.redirect(new URL("/entrar?erro=link", request.url));

  // Quem ainda não tem nome (ex.: primeiro acesso por link mágico) passa por /boas-vindas.
  const { data: profile } = await supabase.from("profiles").select("first_name").eq("id", userId).maybeSingle();
  return NextResponse.redirect(new URL(profile?.first_name ? next : "/boas-vindas", request.url));
}
