import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { NameForm } from "@/components/name-form";

export const metadata: Metadata = {
  title: "Boas-vindas · Ponte",
};

/** Pede o nome de quem entrou sem ele (link mágico, ou conta criada antes do cadastro com nome). */
export default function WelcomePage() {
  return (
    <AuthShell title="Como podemos te chamar?" subtitle="É o nome que aparece no seu painel de treinos.">
      <NameForm />
    </AuthShell>
  );
}
