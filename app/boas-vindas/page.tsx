import type { Metadata } from "next";
import { Logo } from "@/components/icons";
import { NameForm } from "@/components/name-form";

export const metadata: Metadata = {
  title: "Boas-vindas · Ponte",
};

export default function WelcomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-7">
        <div className="px-1 text-ink">
          <Logo />
        </div>
        <section
          aria-labelledby="boas-vindas"
          className="flex flex-col gap-5 rounded-[20px] border border-line bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col gap-1.5">
            <h1 id="boas-vindas" className="text-[26px] font-semibold">
              Como podemos te chamar?
            </h1>
            <p className="text-sm leading-relaxed text-muted">É o nome que aparece no seu painel de treinos.</p>
          </div>
          <NameForm />
        </section>
      </div>
    </main>
  );
}
