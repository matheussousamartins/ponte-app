import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { MagicLinkForm } from "@/components/auth/magic-link-form";
import { SignInForm } from "@/components/auth/sign-in-form";
import { LOGIN_METHOD } from "@/lib/auth-config";

export const metadata: Metadata = {
  title: "Entrar · Ponte",
};

async function LoginContent({ searchParams }: { searchParams: PageProps<"/entrar">["searchParams"] }) {
  const { next, erro } = await searchParams;
  const nextPath = typeof next === "string" ? next : "/";
  return (
    <>
      {erro && (
        <p role="alert" className="rounded-xl bg-attention-soft px-4 py-3 text-sm text-attention-dark">
          O link do e-mail é inválido ou expirou.{" "}
          {LOGIN_METHOD === "password" ? "Entre com sua senha ou reenvie a confirmação." : "Peça um novo abaixo."}
        </p>
      )}
      {LOGIN_METHOD === "magic-link" ? <MagicLinkForm next={nextPath} /> : <SignInForm next={nextPath} />}
    </>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <AuthShell title="Entrar na Ponte" subtitle="Treine a entrevista em inglês da vaga que você quer.">
      <Suspense fallback={<div className="h-64" aria-hidden />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
