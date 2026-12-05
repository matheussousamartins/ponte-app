import type { ReactNode } from "react";
import { Logo } from "@/components/icons";

/** Moldura das telas de acesso (entrar, cadastro, boas-vindas). */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-7">
        <div className="px-1 text-ink">
          <Logo />
        </div>
        <section
          aria-labelledby="auth-titulo"
          className="flex flex-col gap-5 rounded-[20px] border border-line bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col gap-1.5">
            <h1 id="auth-titulo" className="text-[26px] font-semibold">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-muted">{subtitle}</p>
          </div>
          {children}
        </section>
      </div>
    </main>
  );
}
