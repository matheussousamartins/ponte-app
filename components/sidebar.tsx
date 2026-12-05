"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./icons";
import { user } from "@/lib/mock-data";
import { signOut } from "@/app/entrar/actions";

const links = [
  { href: "/", label: "Início" },
  { href: "/entrevista", label: "Entrevistas" },
  { href: "#", label: "Testes práticos" },
  { href: "#", label: "Treino diário" },
  { href: "/relatorio", label: "Relatórios" },
  { href: "#", label: "Guia de vagas" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Menu principal"
      className="w-full border-b border-line bg-white md:w-64 md:shrink-0 md:self-stretch md:border-r md:border-b-0"
    >
      <div className="flex flex-col gap-6 px-5 py-5 md:sticky md:top-0 md:h-screen md:gap-7 md:py-7">
      <Link href="/" className="px-2 text-ink">
        <Logo />
      </Link>

      <ul className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
        {links.map((link) => {
          const active = link.href === pathname;
          return (
            <li key={link.label} className="shrink-0">
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-[10px] px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? "bg-brand-soft font-semibold text-brand-dark"
                    : "text-ink-soft hover:bg-canvas hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto hidden flex-col gap-2 rounded-2xl bg-canvas p-4 md:flex">
        <span className="text-sm font-semibold">{user.plan.name}</span>
        <span className="text-sm leading-snug text-muted">
          {user.plan.used} de {user.plan.limit} entrevistas simuladas usadas este mês.
        </span>
        <Link href="#" className="text-sm font-semibold text-brand hover:text-brand-dark">
          Ver planos
        </Link>
      </div>

      <form action={signOut} className="md:-mt-3">
        <button
          type="submit"
          className="min-h-11 w-full rounded-[10px] px-3 text-left text-sm text-ink-soft transition-colors hover:bg-canvas hover:text-ink"
        >
          Sair
        </button>
      </form>
      </div>
    </nav>
  );
}
