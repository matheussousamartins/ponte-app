import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { LOGIN_METHOD } from "@/lib/auth-config";

export const metadata: Metadata = {
  title: "Criar conta · Ponte",
};

export default function SignUpPage() {
  // No login por link mágico a conta é criada no primeiro acesso, sem cadastro separado.
  if (LOGIN_METHOD === "magic-link") redirect("/entrar");

  return (
    <AuthShell title="Criar sua conta" subtitle="Grátis. Comece treinando a entrevista da vaga que você quer.">
      <SignUpForm />
    </AuthShell>
  );
}
