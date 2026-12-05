import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/icons";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Entrar · Ponte",
};

async function LoginFormWithNext({ searchParams }: { searchParams: PageProps<"/entrar">["searchParams"] }) {
  const { next, erro } = await searchParams;
  return (
    <>
      {erro && (
        <p role="alert" className="rounded-xl bg-attention-soft px-4 py-3 text-sm text-attention-dark">
          O link de acesso é inválido ou expirou. Peça um novo código abaixo.
        </p>
      )}
      <LoginForm next={typeof next === "string" ? next : "/"} />
    </>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-7">
        <div className="px-1 text-ink">
          <Logo />
        </div>
        <section
          aria-labelledby="entrar"
          className="flex flex-col gap-5 rounded-[20px] border border-line bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col gap-1.5">
            <h1 id="entrar" className="text-[26px] font-semibold">
              Entrar na Ponte
            </h1>
            <p className="text-sm leading-relaxed text-muted">
              Treine a entrevista em inglês da vaga que você quer.
            </p>
          </div>
          <Suspense fallback={<div className="h-48" aria-hidden />}>
            <LoginFormWithNext searchParams={searchParams} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
