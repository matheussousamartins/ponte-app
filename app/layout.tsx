import type { Metadata } from "next";
// Fontes incluídas no projeto (sem depender do Google Fonts na hora do build).
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ponte · Inglês para conquistar a vaga internacional",
  description: "Treine a entrevista em inglês da vaga que você quer, com IA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full bg-canvas text-ink">{children}</body>
    </html>
  );
}
